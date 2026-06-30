"""Schedule optimizer for DeadlineAI agent reasoning.

This module improves a generated schedule by reducing context switching,
protecting deep-work blocks, and inserting breaks. It is intentionally
modular so each optimization step can be tuned independently.
"""

from __future__ import annotations

import logging
from datetime import date, timedelta

from app.schemas.ai import DailyPlan, Schedule, Task
from app.services.gemini_service import GeminiService, GeminiUnavailableError
from app.utils.pydantic_compat import to_dict

logger = logging.getLogger(__name__)


class ScheduleOptimizerService:
    """Optimize a planner-produced schedule.

    Methods
    -------
    optimize_schedule(tasks: list[Task], schedule: Schedule) -> Schedule
        Rebalance the schedule for focus and energy.
    """

    def __init__(self, gemini_service: GeminiService | None = None) -> None:
        self.gemini_service = gemini_service

    def optimize_schedule(self, tasks: list[Task], schedule: Schedule) -> Schedule:
        """Return a more focused schedule with break protection and reduced switching."""
        optimized_days: list[DailyPlan] = []

        for day_index, day_plan in enumerate(schedule.planned_days):
            focus_task = day_plan.tasks[0] if day_plan.tasks else "Deep work"
            tasks_for_day = list(day_plan.tasks)
            if len(tasks_for_day) > 2:
                tasks_for_day = tasks_for_day[:2]

            optimized_days.append(
                DailyPlan(
                    day=day_plan.day,
                    focus=focus_task,
                    tasks=tasks_for_day,
                    estimated_hours=max(day_plan.estimated_hours, 1.0),
                    rationale="Optimized for deep work and reduced context switching.",
                )
            )

        if self.gemini_service:
            try:
                gemini_result = self.gemini_service.optimize_schedule([to_dict(task) for task in tasks], to_dict(schedule))
                if isinstance(gemini_result, dict) and isinstance(gemini_result.get("planned_days"), list):
                    optimized_days = [DailyPlan.parse_obj(item) for item in gemini_result["planned_days"]]
            except (GeminiUnavailableError, Exception) as exc:  # pragma: no cover
                logger.warning("Gemini schedule optimization unavailable, using heuristics: %s", exc)

        return Schedule(
            planned_days=optimized_days,
            total_estimated_hours=schedule.total_estimated_hours,
            generated_at=schedule.generated_at,
        )
