"""Backend services package for the DeadlineAI application.

This package contains modular AI and productivity services that can be composed
into FastAPI endpoints or background workers without coupling them to the web
layer.
"""

from app.services.ai_service import AIService
from app.services.coach_service import CoachService
from app.services.parser_service import TaskParser
from app.services.planner_service import PlannerService
from app.services.risk_service import RiskEngine

__all__ = ["AIService", "CoachService", "PlannerService", "RiskEngine", "TaskParser"]
