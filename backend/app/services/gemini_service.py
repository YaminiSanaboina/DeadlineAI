"""Gemini integration service.

This module encapsulates all interactions with Google Gemini via the
`google-generativeai` package. All calls are isolated here so the model
implementation can be replaced in the future without changing the rest of the
codebase.

Behavioral contract
- Each method returns structured JSON-compatible Python objects (dicts/lists)
  and never plain free text.
- Responses are validated against Pydantic models where appropriate by the
  caller. This service only ensures the remote call and JSON parsing.
- If Gemini is unavailable, each method raises a GeminiUnavailableError so
  callers can perform fallback heuristics.

NOTE: Gemini calls are wrapped in try/except to avoid crashing the API. TODO
optimize prompts for conciseness and cost after the baseline is validated.
"""

from __future__ import annotations

import json
import logging
import os
from datetime import date, datetime
from typing import Any, Dict, List

logger = logging.getLogger(__name__)


class GeminiUnavailableError(RuntimeError):
    """Raised when the Gemini client is unavailable or returns invalid data."""


class GeminiService:
    """Light wrapper around the google-generativeai client.

    Usage
    -----
    service = GeminiService()
    tasks = service.parse_tasks(text)
    """

    def __init__(self) -> None:
        self._enabled = False
        self._client = None
        self.api_key = os.environ.get("GEMINI_API_KEY")
        if not self.api_key:
            logger.warning("GEMINI_API_KEY not set; GeminiService disabled.")
            return

        try:
            import google.generativeai as genai  # type: ignore

            genai.configure(api_key=self.api_key)
            self._client = genai
            self._enabled = True
            logger.info("GeminiService initialized and enabled.")
        except Exception as exc:  # ImportError, RuntimeError, etc.
            logger.exception("Failed to initialize google-generativeai client: %s", exc)
            self._enabled = False

    def _load_prompt(self, name: str) -> str:
        base = os.path.join(os.path.dirname(__file__), "..", "prompts")
        path = os.path.abspath(os.path.join(base, name))
        with open(path, "r", encoding="utf-8") as fh:
            return fh.read()

    def _json_dumps(self, value: Any) -> str:
        """Serialize payloads for prompt injection, handling dates and Pydantic models."""

        def default_handler(obj: Any) -> Any:
            if isinstance(obj, (date, datetime)):
                return obj.isoformat()
            if hasattr(obj, "model_dump"):
                return obj.model_dump()
            if hasattr(obj, "dict"):
                return obj.dict()
            if isinstance(obj, set):
                return sorted(obj)
            raise TypeError(f"Object of type {type(obj).__name__} is not JSON serializable")

        return json.dumps(value, ensure_ascii=False, default=default_handler)

    def _call_model(self, prompt: str, **kwargs: Any) -> Dict[str, Any]:
        """Invoke the Gemini model and parse JSON output.

        Returns a parsed JSON object. If the model is disabled or returns
        non-JSON, raise GeminiUnavailableError.
        """
        if not self._enabled or not self._client:
            raise GeminiUnavailableError("Gemini client not available")

        try:
            # Example call shape; adapt if client API changes.
            response = self._client.generate_text(model="gemini-1.0", prompt=prompt, max_output_tokens=1024)

            # The client may expose different fields; try to find text.
            text = None
            if hasattr(response, "text"):
                text = response.text
            elif isinstance(response, dict) and "candidates" in response:
                cand = response.get("candidates")
                if cand and isinstance(cand, list):
                    text = cand[0].get("content")
            elif isinstance(response, str):
                text = response

            if not text:
                logger.error("Gemini response did not contain text: %s", response)
                raise GeminiUnavailableError("No text in Gemini response")

            # The prompts MUST instruct the model to return pure JSON.
            parsed = json.loads(text)

            # Log request/response for auditability.
            logger.debug("Gemini request prompt: %s", prompt)
            logger.debug("Gemini raw response text: %s", text)
            logger.debug("Gemini parsed JSON: %s", parsed)

            return parsed
        except GeminiUnavailableError:
            raise
        except Exception as exc:
            logger.exception("Gemini call failed: %s", exc)
            raise GeminiUnavailableError("Gemini call failed")

    def parse_tasks(self, text: str) -> List[Dict[str, Any]]:
        """Parse natural-language text into a list of task dicts.

        Returns
        -------
        list[dict]
            Each dict should follow the `Task` schema (id, title, description,
            estimated_hours, priority_score, priority, due_days, category, tags).
        """
        prompt = self._load_prompt("task_parser.txt")
        prompt = prompt.replace("{{INPUT}}", text)

        result = self._call_model(prompt)
        tasks = result.get("tasks") if isinstance(result, dict) else None
        if not isinstance(tasks, list):
            raise GeminiUnavailableError("Invalid tasks response from Gemini")
        return tasks

    def estimate_effort(self, tasks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Annotate tasks with estimated effort (hours).

        Input is a list of task dicts; output should be a list of task dicts with
        `estimated_hours` added.
        """
        prompt = self._load_prompt("planner.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", json.dumps(tasks, ensure_ascii=False))

        result = self._call_model(prompt)
        out = result.get("tasks") if isinstance(result, dict) else None
        if not isinstance(out, list):
            raise GeminiUnavailableError("Invalid effort response from Gemini")
        return out

    def prioritize_tasks(self, tasks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Return tasks with `priority_score` and `priority` label.

        Output must be a list of annotated task dicts.
        """
        prompt = self._load_prompt("planner.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt + "\n\n" + "Determine priority and return JSON with tasks field."

        result = self._call_model(prompt)
        out = result.get("tasks") if isinstance(result, dict) else None
        if not isinstance(out, list):
            raise GeminiUnavailableError("Invalid priority response from Gemini")
        return out

    def generate_schedule(self, tasks: List[Dict[str, Any]], days_ahead: int = 7) -> Dict[str, Any]:
        """Generate a schedule JSON object from annotated tasks.

        Returns an object compatible with the `Schedule` schema.
        """
        prompt = self._load_prompt("planner.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt.replace("{{DAYS_AHEAD}}", str(days_ahead))

        result = self._call_model(prompt)
        schedule = result.get("schedule") if isinstance(result, dict) else None
        if not isinstance(schedule, dict):
            raise GeminiUnavailableError("Invalid schedule response from Gemini")
        return schedule

    def predict_deadline_risk(self, tasks: List[Dict[str, Any]], schedule: Dict[str, Any]) -> Dict[str, Any]:
        """Return a structured risk report JSON.

        The report must match the `RiskReport` schema.
        """
        prompt = self._load_prompt("risk_predictor.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt.replace("{{SCHEDULE_JSON}}", self._json_dumps(schedule))

        result = self._call_model(prompt)
        report = result.get("risk_report") if isinstance(result, dict) else None
        if not isinstance(report, dict):
            raise GeminiUnavailableError("Invalid risk response from Gemini")
        return report

    def analyze_context(self, tasks: List[Dict[str, Any]], text: str) -> Dict[str, Any]:
        """Analyze the user context and return structured context metadata."""
        prompt = self._load_prompt("context_analyzer.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt.replace("{{TEXT}}", text)

        result = self._call_model(prompt)
        payload = result.get("context_analysis") if isinstance(result, dict) else None
        if not isinstance(payload, dict):
            raise GeminiUnavailableError("Invalid context analysis response from Gemini")
        return payload

    def analyze_workload(self, tasks: List[Dict[str, Any]], context: Dict[str, Any]) -> Dict[str, Any]:
        """Return structured workload estimation for the current task set."""
        prompt = self._load_prompt("workload_analyzer.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt.replace("{{CONTEXT_JSON}}", self._json_dumps(context))

        result = self._call_model(prompt)
        payload = result.get("workload_analysis") if isinstance(result, dict) else None
        if not isinstance(payload, dict):
            raise GeminiUnavailableError("Invalid workload analysis response from Gemini")
        return payload

    def generate_decisions(self, risk_report: Dict[str, Any], workload: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Return structured decision recommendations."""
        prompt = self._load_prompt("decision_engine.txt")
        prompt = prompt.replace("{{RISK_JSON}}", self._json_dumps(risk_report))
        prompt = prompt.replace("{{WORKLOAD_JSON}}", self._json_dumps(workload))
        prompt = prompt.replace("{{CONTEXT_JSON}}", self._json_dumps(context))

        result = self._call_model(prompt)
        payload = result.get("decisions") if isinstance(result, dict) else None
        if not isinstance(payload, dict):
            raise GeminiUnavailableError("Invalid decision response from Gemini")
        return payload

    def optimize_schedule(self, tasks: List[Dict[str, Any]], schedule: Dict[str, Any]) -> Dict[str, Any]:
        """Return an optimized schedule payload."""
        prompt = self._load_prompt("optimizer.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt.replace("{{SCHEDULE_JSON}}", self._json_dumps(schedule))

        result = self._call_model(prompt)
        payload = result.get("schedule") if isinstance(result, dict) else None
        if not isinstance(payload, dict):
            raise GeminiUnavailableError("Invalid optimized schedule response from Gemini")
        return payload

    def generate_coaching_advice(self, tasks: List[Dict[str, Any]], schedule: Dict[str, Any], risk: Dict[str, Any]) -> Dict[str, Any]:
        """Generate structured coaching advice JSON.

        Output must match the `CoachAdvice` schema.
        """
        prompt = self._load_prompt("coach.txt")
        prompt = prompt.replace("{{TASKS_JSON}}", self._json_dumps(tasks))
        prompt = prompt.replace("{{SCHEDULE_JSON}}", self._json_dumps(schedule))
        prompt = prompt.replace("{{RISK_JSON}}", self._json_dumps(risk))

        result = self._call_model(prompt)
        advice = result.get("coach_advice") if isinstance(result, dict) else None
        if not isinstance(advice, dict):
            raise GeminiUnavailableError("Invalid coach advice from Gemini")
        return advice
