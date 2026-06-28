"""Productivity coaching service for the DeadlineAI backend.

This module produces simple, structured coaching guidance based on the parsed
workload, generated schedule, and risk assessment. It does not yet call Gemini;
it provides a deterministic placeholder interface that a future AI coach can
extend.
"""

from __future__ import annotations

from app.schemas.ai import CoachAdvice, RiskReport, Schedule, Task


class CoachService:
    """Generate productivity advice for a planned workload.

    Methods
    -------
    generate_productivity_advice(tasks: list[Task], schedule: Schedule, risk_report: RiskReport) -> CoachAdvice
        Create coaching guidance based on the current planning state.
    """

    def generate_productivity_advice(
        self,
        tasks: list[Task],
        schedule: Schedule,
        risk_report: RiskReport,
    ) -> CoachAdvice:
        """Create a coaching response for the user.

        Parameters
        ----------
        tasks:
            The tasks included in the planning run.
        schedule:
            The schedule produced by the planner.
        risk_report:
            The evaluated risk of the plan.

        Returns
        -------
        CoachAdvice
            A structured set of coaching tips and a recommended next step.
        """
        if not tasks:
            return CoachAdvice(
                summary="No work has been identified yet.",
                next_action="Add a few tasks to begin planning.",
                guidance=["Start with the smallest actionable item."],
                confidence=0.5,
            )

        top_task = max(tasks, key=lambda task: task.priority_score)
        next_action = f"Start with '{top_task.title}' and block time for it first."
        guidance = [
            "Focus on one high-impact task at a time.",
            "Keep the plan visible and review it daily.",
        ]

        if risk_report.overall_risk in {"high", "critical"}:
            guidance.append("Reduce scope and split large work into smaller milestones.")

        # TODO: Replace this deterministic coaching logic with Gemini-based advice.
        return CoachAdvice(
            summary=f"Your plan is centered on {top_task.title} and should be reviewed proactively.",
            next_action=next_action,
            guidance=guidance,
            confidence=0.8,
        )
