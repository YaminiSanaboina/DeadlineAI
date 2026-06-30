"""Decision engine for DeadlineAI agent reasoning.

This module translates context, workload, and risk into concrete operational
recommendations. The decisions are emitted as structured JSON-like objects so
other services can consume them without parsing free text.
"""

from __future__ import annotations

import logging
from typing import Any

from app.schemas.ai import Decision, RiskReport, WorkloadAnalysis
from app.services.gemini_service import GeminiService, GeminiUnavailableError
from app.utils.pydantic_compat import to_dict

logger = logging.getLogger(__name__)


class DecisionEngineService:
    """Generate action-oriented decisions from planning state.

    Methods
    -------
    generate_decisions(risk_report: RiskReport, workload: WorkloadAnalysis, context: dict | None = None) -> list[Decision]
        Produce a list of recommended decisions.
    """

    def __init__(self, gemini_service: GeminiService | None = None) -> None:
        self.gemini_service = gemini_service

    def generate_decisions(self, risk_report: RiskReport, workload: WorkloadAnalysis, context: dict[str, Any] | None = None) -> list[Decision]:
        """Create a list of decisions based on the current state."""
        decisions: list[Decision] = []

        if risk_report.score >= 80:
            decisions.append(
                Decision(
                    trigger="deadline risk exceeds 80%",
                    decision="Escalate immediately and reduce scope to the highest-impact tasks.",
                    recommended_actions=["Focus on the top task", "Drop non-essential work"],
                    confidence=0.95,
                )
            )
        elif risk_report.score >= 55:
            decisions.append(
                Decision(
                    trigger="deadline risk elevated",
                    decision="Protect a deep-work block and cut context switching.",
                    recommended_actions=["Block 90 minutes", "Limit meetings"],
                    confidence=0.85,
                )
            )

        if workload.workload_density > 70:
            decisions.append(
                Decision(
                    trigger="schedule conflicts exist",
                    decision="Rebalance the schedule to lower workload density and introduce breaks.",
                    recommended_actions=["Split tasks", "Insert breaks"],
                    confidence=0.9,
                )
            )

        if context and context.get("detected_context"):
            decisions.append(
                Decision(
                    trigger="context detected",
                    decision="Prioritize the most urgent context-specific work first.",
                    recommended_actions=["Align tasks to detected context", "Avoid unrelated tasks"],
                    confidence=0.8,
                )
            )

        if not decisions:
            decisions.append(
                Decision(
                    trigger="steady state",
                    decision="Maintain momentum with one focused work block.",
                    recommended_actions=["Work on the top task", "Review progress at the end of the session"],
                    confidence=0.75,
                )
            )

        if self.gemini_service:
            try:
                gemini_result = self.gemini_service.generate_decisions(
                    to_dict(risk_report),
                    to_dict(workload),
                    context or {},
                )
                if isinstance(gemini_result, dict) and isinstance(gemini_result.get("decisions"), list):
                    converted = []
                    for item in gemini_result["decisions"]:
                        try:
                            converted.append(Decision.parse_obj(item))
                        except Exception:
                            logger.warning("Invalid decision from Gemini: %s", item)
                    if converted:
                        decisions = converted
            except (GeminiUnavailableError, Exception) as exc:  # pragma: no cover
                logger.warning("Gemini decision generation unavailable, using heuristics: %s", exc)

        return decisions
