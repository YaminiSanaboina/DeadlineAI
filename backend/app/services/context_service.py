"""Context analysis service for DeadlineAI agent reasoning.

This module detects the high-level context behind a task input so the planner
can reason about the user's environment rather than only the raw task list.
The implementation is intentionally modular so the heuristics can later be
replaced by more advanced model-driven analysis.
"""

from __future__ import annotations

import logging
from typing import Any

from app.schemas.ai import ContextAnalysis, Task
from app.services.gemini_service import GeminiService, GeminiUnavailableError
from app.utils.pydantic_compat import to_dict

logger = logging.getLogger(__name__)


class ContextAnalyzerService:
    """Detect user context and intent from raw input.

    Methods
    -------
    analyze_context(tasks: list[Task], text: str) -> dict
        Produce a structured context analysis object.
    """

    def __init__(self, gemini_service: GeminiService | None = None) -> None:
        self.gemini_service = gemini_service

    def analyze_context(self, tasks: list[Task], text: str) -> ContextAnalysis:
        """Analyze free-form input and infer the relevant user context.

        Parameters
        ----------
        tasks:
            Parsed tasks extracted from the input.
        text:
            Original natural-language user request.

        Returns
        -------
        ContextAnalysis
            A structured summary of recognized context signals.
        """
        normalized = " ".join([task.title for task in tasks]) + " " + text
        candidate_text = normalized.lower()

        detected_tags: list[str] = []
        for keyword in ["exam", "exams", "midterm", "final"]:
            if keyword in candidate_text:
                detected_tags.append("exams")
        for keyword in ["interview", "interviews", "job", "offer"]:
            if keyword in candidate_text:
                detected_tags.append("interviews")
        for keyword in ["meeting", "meetings", "sync", "standup"]:
            if keyword in candidate_text:
                detected_tags.append("meetings")
        for keyword in ["assignment", "assignments", "homework", "submission"]:
            if keyword in candidate_text:
                detected_tags.append("assignments")
        for keyword in ["project", "projects", "build", "ship", "launch"]:
            if keyword in candidate_text:
                detected_tags.append("projects")
        for keyword in ["goal", "goals", "personal", "habit", "fitness"]:
            if keyword in candidate_text:
                detected_tags.append("personal goals")

        # Deduplicate while preserving order.
        detected_tags = list(dict.fromkeys(detected_tags))

        summary = "User intent appears focused on general productivity." if not detected_tags else f"Detected context categories: {', '.join(detected_tags)}."

        if self.gemini_service:
            try:
                gemini_result = self.gemini_service.analyze_context([to_dict(task) for task in tasks], text)
                if isinstance(gemini_result, dict):
                    detected_tags = gemini_result.get("detected_context", detected_tags)
                    summary = gemini_result.get("summary", summary)
            except (GeminiUnavailableError, Exception) as exc:  # pragma: no cover - network fallback
                logger.warning("Gemini context analysis unavailable, using heuristics: %s", exc)

        return ContextAnalysis(
            detected_context=detected_tags,
            summary=summary,
            confidence=0.95 if detected_tags else 0.7,
        )
