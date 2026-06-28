"""FastAPI application entrypoint for the DeadlineAI backend.

This module creates the FastAPI app, exposes a lightweight AI planning
endpoint, and keeps the web layer separate from the underlying AI services.
"""

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.services.ai_service import AIService

app = FastAPI(title="DeadlineAI Backend", version="0.1.0")

ai_service = AIService()


class PlannerRequest(BaseModel):
    """Request schema for planning a free-form task description."""

    text: str = Field(..., description="Natural-language task input to analyze.")
    days_ahead: int = Field(default=7, ge=1, le=30, description="How many days to include in the plan.")


@app.get("/health")
def health_check() -> dict[str, str]:
    """Simple health endpoint used for service readiness checks."""
    return {"status": "ok"}


@app.post("/ai/plan", response_model=dict)
def plan_tasks(payload: PlannerRequest) -> dict:
    """Generate a structured AI planning response from free-form input.

    This endpoint intentionally uses the modular service layer and does not yet
    connect to Gemini. It is designed to be extended later without changing the
    API contract.
    """
    response = ai_service.process_input(payload.text, days_ahead=payload.days_ahead)
    return response.model_dump()
