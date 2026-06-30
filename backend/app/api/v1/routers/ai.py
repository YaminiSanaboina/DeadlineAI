from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.ai_service import AIService
from app.utils.pydantic_compat import to_dict

router = APIRouter(prefix="/ai", tags=["ai"])
ai_service = AIService()


class PlannerRequest(BaseModel):
    text: str = Field(..., description="Natural-language task input to analyze.")
    days_ahead: int = Field(default=7, ge=0, le=30, description="How many days to include in the plan. Use 0 to only parse tasks without scheduling.")


@router.post("/plan")
def plan_tasks(payload: PlannerRequest) -> dict:
    response = ai_service.process_input(payload.text, days_ahead=payload.days_ahead)
    return to_dict(response)

