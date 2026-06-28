"""Task parsing service for the DeadlineAI backend.

This module is responsible for converting free-form natural language into a
normalized list of tasks. The current implementation uses deterministic,
heuristic-based parsing so the rest of the pipeline can be exercised without
requiring any Gemini API calls.

The interface is intentionally simple and extensible so a future Gemini-backed
parser can replace or augment the placeholder logic without changing callers.
"""

from __future__ import annotations

from typing import Iterable

from app.schemas.ai import Task


class TaskParser:
    """Extracts structured tasks from user input.

    Methods
    -------
    parse_input(text: str) -> list[Task]
        Convert free-form text into a normalized task list.
    """

    def parse_input(self, text: str) -> list[Task]:
        """Parse natural-language input into a list of tasks.

        Parameters
        ----------
        text:
            Raw user text representing goals, tasks, or deadlines.

        Returns
        -------
        list[Task]
            A normalized task collection ready for downstream planning.
        """
        if not text or not text.strip():
            return []

        # TODO: Replace this heuristic parser with Gemini-powered extraction.
        # The current implementation splits input into bullet-like lines and creates
        # a single task per non-empty line to keep the contract predictable.
        lines = [line.strip() for line in text.splitlines() if line.strip()]

        tasks: list[Task] = []
        for index, line in enumerate(lines, start=1):
            tasks.append(
                Task(
                    id=f"task-{index}",
                    title=line[:80],
                    description="Extracted from natural-language input.",
                    source_text=line,
                    category="general",
                    tags=["parsed"],
                )
            )

        return tasks

    def parse_many(self, texts: Iterable[str]) -> list[Task]:
        """Parse multiple input strings and aggregate the resulting tasks."""
        tasks: list[Task] = []
        for text in texts:
            tasks.extend(self.parse_input(text))
        return tasks
