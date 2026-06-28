"""Planning service for the DeadlineAI backend.

This module contains the orchestration logic for transforming parsed tasks into
an actionable schedule. It uses deterministic heuristics in the placeholder
implementation so the pipeline can be exercised without any AI model calls.

The planner intentionally exposes a narrow interface and keeps all business
logic isolated from the web layer.
"""

from __future__ import annotations

from datetime import date, timedelta

from app.schemas.ai import DailyPlan, Schedule, Task


class PlannerService:
    """Generate an initial schedule from a list of tasks.

    Methods
    -------
    generate_schedule(tasks: list[Task], days_ahead: int = 7) -> Schedule
        Create a simple daily schedule from the provided tasks.
    """

    def generate_schedule(self, tasks: list[Task], days_ahead: int = 7) -> Schedule:
        """Create a basic schedule plan.

        Parameters
        ----------
        tasks:
            Parsed tasks that need to be scheduled.
        days_ahead:
            The number of days to include in the generated plan.

        Returns
        -------
        Schedule
            A simple daily breakdown of work with estimated loads.
        """
        if not tasks:
            return Schedule(planned_days=[], total_estimated_hours=0.0)

        sorted_tasks = sorted(tasks, key=lambda task: (-task.priority_score, task.estimated_hours))
        planned_days: list[DailyPlan] = []
        remaining_tasks = list(sorted_tasks)
        current_day = date.today()

        for day_index in range(days_ahead):
            if not remaining_tasks:
                break

            day_tasks = remaining_tasks[: max(1, min(3, len(remaining_tasks)))]
            remaining_tasks = remaining_tasks[max(1, min(3, len(remaining_tasks))):]
            total_hours = sum(task.estimated_hours for task in day_tasks)
            planned_days.append(
                DailyPlan(
                    day=current_day + timedelta(days=day_index),
                    focus=day_tasks[0].title,
                    tasks=[task.title for task in day_tasks],
                    estimated_hours=round(total_hours, 2),
                    rationale="Generated from priority and effort heuristics.",
                )
            )

        return Schedule(
            planned_days=planned_days,
            total_estimated_hours=round(sum(task.estimated_hours for task in sorted_tasks), 2),
        )
