"""High-level AI orchestration service for the DeadlineAI backend.

This module provides the main entry point for the AI pipeline. It coordinates
parsing, prioritization, scheduling, risk estimation, and coaching advice while
keeping each responsibility in its own service module.

The current implementation uses deterministic heuristics and placeholder logic.
Gemini integration points are marked with TODO comments so a future model-backed
version can be introduced without changing the service contract.
"""

from __future__ import annotations

from app.schemas.ai import CoachAdvice, ContextAnalysis, Decision, PlannerResponse, RiskReport, Schedule, Task, WorkloadAnalysis
from app.services.coach_service import CoachService
from app.utils.pydantic_compat import to_dict
from app.services.context_service import ContextAnalyzerService
from app.services.decision_service import DecisionEngineService
from app.services.optimizer_service import ScheduleOptimizerService
from app.services.parser_service import TaskParser
from app.services.planner_service import PlannerService
from app.services.risk_service import RiskEngine
from app.services.workload_service import WorkloadAnalyzerService

import logging

logger = logging.getLogger(__name__)

# Import GeminiService lazily to keep optional dependency boundary clear.
try:
    from app.services.gemini_service import GeminiService, GeminiUnavailableError
except Exception:  # pragma: no cover - optional dependency
    GeminiService = None  # type: ignore
    GeminiUnavailableError = Exception  # type: ignore


class AIService:
    """Coordinate the AI planning pipeline.

    Methods
    -------
    process_input(text: str, days_ahead: int = 7) -> PlannerResponse
        Parse tasks, generate a schedule, score risk, and produce coaching advice.
    """

    def __init__(self) -> None:
        """Initialize the modular service components used by the pipeline."""
        self.gemini = None
        if GeminiService is not None:
            try:
                self.gemini = GeminiService()
                if getattr(self.gemini, "_enabled", False):
                    logger.info("AIService will use GeminiService for model-backed operations.")
                else:
                    logger.info("GeminiService present but disabled; falling back to heuristics.")
            except Exception:
                logger.exception("Failed to initialize GeminiService; falling back to heuristics.")
                self.gemini = None

        self.parser = TaskParser()
        self.context_analyzer = ContextAnalyzerService(self.gemini)
        self.workload_analyzer = WorkloadAnalyzerService(self.gemini)
        self.planner = PlannerService()
        self.optimizer = ScheduleOptimizerService(self.gemini)
        self.risk_engine = RiskEngine()
        self.decision_engine = DecisionEngineService(self.gemini)
        self.coach = CoachService()

    def process_input(self, text: str, days_ahead: int = 7) -> PlannerResponse:
        """Run the full AI planning pipeline for a block of natural-language input.

        Parameters
        ----------
        text:
            User-provided natural-language text describing tasks and deadlines.
        days_ahead:
            Number of days to include in the generated schedule.

        Returns
        -------
        PlannerResponse
            A fully structured response containing parsed tasks, schedule, risk,
            coaching advice, and planner notes.
        """
        # First, try to use Gemini for parsing/prioritization/scheduling.
        parsed_tasks: list[Task] = []
        notes: list[str] = []

        # Attempt Gemini-based pipeline where available. Each step falls back
        # to the local heuristics on failure and logs the incident.
        if self.gemini:
            try:
                raw_tasks = self.gemini.parse_tasks(text)
                # Validate and coerce into Pydantic Task models
                for raw in raw_tasks:
                    try:
                        parsed_tasks.append(Task.parse_obj(raw))
                    except Exception:
                        logger.exception("Invalid task from Gemini, skipping: %s", raw)

                # If Gemini returned no valid tasks, fall back to parser.
                if not parsed_tasks:
                    logger.info("Gemini returned no valid tasks; falling back to parser.")
                    parsed_tasks = self.parser.parse_input(text)
                else:
                    notes.append("Parsed tasks using Gemini.")
            except GeminiUnavailableError as exc:
                logger.warning("Gemini parse_tasks failed: %s", exc)
                parsed_tasks = self.parser.parse_input(text)
            except Exception:
                logger.exception("Unexpected error during Gemini parse_tasks; falling back.")
                parsed_tasks = self.parser.parse_input(text)
        else:
            parsed_tasks = self.parser.parse_input(text)

        if not parsed_tasks:
            parsed_tasks = [
                Task(
                    id="task-empty",
                    title="No actionable items found",
                    description="The input did not contain any extractable tasks.",
                    source_text=text,
                    category="general",
                    tags=["empty"],
                )
            ]

        # Next: estimation and prioritization -> schedule
        schedule: Schedule
        risk_report: RiskReport
        coach_advice: CoachAdvice

        if self.gemini:
            try:
                # Use Gemini to estimate/prioritize when possible.
                raw_tasks = [to_dict(t) for t in parsed_tasks]
                annotated = self.gemini.estimate_effort(raw_tasks)
                prioritized = self.gemini.prioritize_tasks(annotated)
                # Validate and coerce back into Task models
                final_tasks: list[Task] = []
                for raw in prioritized:
                    try:
                        final_tasks.append(Task.parse_obj(raw))
                    except Exception:
                        logger.exception("Invalid annotated task from Gemini: %s", raw)

                if not final_tasks:
                    logger.info("Gemini did not return annotated tasks; falling back to heuristics.")
                    final_tasks = parsed_tasks
                else:
                    notes.append("Annotated and prioritized tasks using Gemini.")

                # Generate schedule
                try:
                    schedule_dict = self.gemini.generate_schedule([to_dict(t) for t in final_tasks], days_ahead=days_ahead)
                    schedule = Schedule.parse_obj(schedule_dict)
                    notes.append("Generated schedule using Gemini.")
                except Exception:
                    logger.exception("Gemini schedule generation failed; falling back.")
                    schedule = self.planner.generate_schedule(final_tasks, days_ahead=days_ahead)

                # Risk
                try:
                    risk_dict = self.gemini.predict_deadline_risk([to_dict(t) for t in final_tasks], to_dict(schedule))
                    risk_report = RiskReport.parse_obj(risk_dict)
                    notes.append("Predicted risk using Gemini.")
                except Exception:
                    logger.exception("Gemini risk prediction failed; falling back.")
                    risk_report = self.risk_engine.predict_deadline_risk(final_tasks, schedule)

                # Coach
                try:
                    coach_dict = self.gemini.generate_coaching_advice([to_dict(t) for t in final_tasks], to_dict(schedule), to_dict(risk_report))
                    coach_advice = CoachAdvice.parse_obj(coach_dict)
                    notes.append("Generated coaching advice using Gemini.")
                except Exception:
                    logger.exception("Gemini coaching failed; falling back.")
                    coach_advice = self.coach.generate_productivity_advice(final_tasks, schedule, risk_report)

            except GeminiUnavailableError:
                logger.warning("Gemini unavailable mid-pipeline; using heuristics for remainder.")
                schedule = self.planner.generate_schedule(parsed_tasks, days_ahead=days_ahead)
                risk_report = self.risk_engine.predict_deadline_risk(parsed_tasks, schedule)
                coach_advice = self.coach.generate_productivity_advice(parsed_tasks, schedule, risk_report)
            except Exception:
                logger.exception("Unexpected error in Gemini-backed pipeline; using heuristics.")
                schedule = self.planner.generate_schedule(parsed_tasks, days_ahead=days_ahead)
                risk_report = self.risk_engine.predict_deadline_risk(parsed_tasks, schedule)
                coach_advice = self.coach.generate_productivity_advice(parsed_tasks, schedule, risk_report)
        else:
            # No Gemini: use existing heuristics.
            schedule = self.planner.generate_schedule(parsed_tasks, days_ahead=days_ahead)
        optimized_schedule = self.optimizer.optimize_schedule(parsed_tasks, schedule)
        risk_report = self.risk_engine.predict_deadline_risk(parsed_tasks, optimized_schedule)
        context_analysis = self.context_analyzer.analyze_context(parsed_tasks, text)
        workload_analysis = self.workload_analyzer.analyze_workload(parsed_tasks, to_dict(context_analysis))
        decisions = self.decision_engine.generate_decisions(risk_report, workload_analysis, to_dict(context_analysis))
        coach_advice = self.coach.generate_productivity_advice(parsed_tasks, optimized_schedule, risk_report)
        return PlannerResponse(
            parsed_tasks=parsed_tasks,
            schedule=optimized_schedule,
            risk_report=risk_report,
            coach_advice=coach_advice,
            context_analysis=context_analysis,
            workload_analysis=workload_analysis,
            decisions=decisions,
            notes=notes,
        )

    def build_summary(self, response: PlannerResponse) -> dict[str, object]:
        """Create a lightweight summary payload for downstream consumers."""
        return {
            "task_count": len(response.parsed_tasks),
            "planned_days": len(response.schedule.planned_days),
            "total_hours": response.schedule.total_estimated_hours,
            "risk_level": response.risk_report.overall_risk,
            "next_action": response.coach_advice.next_action,
        }
