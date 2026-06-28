"""Deadline risk evaluation service for the DeadlineAI backend.

This module estimates how risky a planned workload is relative to the available
window before a deadline. The current implementation uses lightweight heuristics
so the rest of the AI pipeline can be exercised without calls to an LLM.

The interface is intentionally simple so a future Gemini-based risk model can be
plugged in without changing consumers.
"""

from __future__ import annotations

from app.schemas.ai import RiskReport, Schedule, Task


class RiskEngine:
    """Assess deadline pressure and generate mitigation suggestions.

    Methods
    -------
    predict_deadline_risk(tasks: list[Task], schedule: Schedule) -> RiskReport
        Score the current plan and return a structured risk report.
    """

    def predict_deadline_risk(self, tasks: list[Task], schedule: Schedule) -> RiskReport:
        """Predict the risk of missing deadlines for a planned workload.

        Parameters
        ----------
        tasks:
            The tasks under consideration.
        schedule:
            The schedule generated for those tasks.

        Returns
        -------
        RiskReport
            A structured risk assessment with mitigation actions.
        """
        if not tasks:
            return RiskReport(overall_risk="low", score=0, reasons=["No tasks available."], recommended_actions=[])

        total_hours = sum(task.estimated_hours for task in tasks)
        avg_priority = sum(task.priority_score for task in tasks) / len(tasks)
        total_days = max(1, len(schedule.planned_days))
        hours_per_day = total_hours / total_days

        score = min(100, int((avg_priority * 0.45) + (hours_per_day * 8) + (len(tasks) * 3)))
        if score >= 80:
            overall_risk = "critical"
        elif score >= 55:
            overall_risk = "high"
        elif score >= 30:
            overall_risk = "medium"
        else:
            overall_risk = "low"

        reasons = [
            f"Estimated workload is {total_hours:.1f} hours across {total_days} planned days.",
            f"Average priority score is {avg_priority:.1f}.",
        ]

        recommended_actions = [
            "Break large tasks into smaller milestones.",
            "Protect focus time for the highest-priority work.",
        ]

        # TODO: Replace this heuristic risk model with a Gemini-based forecast.
        return RiskReport(
            overall_risk=overall_risk,
            score=score,
            reasons=reasons,
            recommended_actions=recommended_actions,
        )
