"""Workload analysis service for DeadlineAI agent reasoning.

This module converts parsed tasks and context into workload estimates that can
inform both planning and decision-making. It keeps the logic separate so the
same metrics can be reused by planning, risk, and coaching stages.
"""

from __future__ import annotations

import logging
from typing import Any

from app.schemas.ai import Task, WorkloadAnalysis
from app.services.gemini_service import GeminiService, GeminiUnavailableError
from app.utils.pydantic_compat import to_dict

logger = logging.getLogger(__name__)


class WorkloadAnalyzerService:
    """Estimate workload shape and pressure from a task set.

    Methods
    -------
    analyze_workload(tasks: list[Task], context: dict | None = None) -> WorkloadAnalysis
        Compute workload density, urgency, and available hours.
    """

    def __init__(self, gemini_service: GeminiService | None = None) -> None:
        self.gemini_service = gemini_service

    def analyze_workload(self, tasks: list[Task], context: dict[str, Any] | None = None) -> WorkloadAnalysis:
        """Create a workload analysis object from tasks and context."""
        total_hours = sum(task.estimated_hours for task in tasks)
        urgency_score = int(min(100, sum(task.priority_score for task in tasks) / max(1, len(tasks))))
        free_hours = max(1.0, 8.0 - total_hours)
        workload_density = round(min(100.0, (total_hours / max(1.0, free_hours)) * 10.0), 2)

        if self.gemini_service:
            try:
                gemini_result = self.gemini_service.analyze_workload([to_dict(task) for task in tasks], context or {})
                if isinstance(gemini_result, dict):
                    total_hours = float(gemini_result.get("total_hours", total_hours))
                    free_hours = float(gemini_result.get("free_hours", free_hours))
                    workload_density = float(gemini_result.get("workload_density", workload_density))
                    urgency_score = int(gemini_result.get("urgency_score", urgency_score))
            except (GeminiUnavailableError, Exception) as exc:  # pragma: no cover
                logger.warning("Gemini workload analysis unavailable, using heuristics: %s", exc)

        return WorkloadAnalysis(
            total_hours=round(total_hours, 2),
            free_hours=round(free_hours, 2),
            workload_density=round(workload_density, 2),
            urgency_score=max(0, min(100, urgency_score)),
        )
