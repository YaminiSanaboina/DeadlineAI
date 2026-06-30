"""FastAPI application entrypoint for the DeadlineAI backend."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.routers.ai import router as ai_router
from app.api.v1.routers.analytics import router as analytics_router
from app.api.v1.routers.calendar import router as calendar_router
from app.api.v1.routers.coach import router as coach_router
from app.api.v1.routers.planner import router as planner_router
from app.api.v1.routers.tasks import router as tasks_router

app = FastAPI(title="DeadlineAI Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router)
app.include_router(tasks_router)
app.include_router(planner_router)
app.include_router(analytics_router)
app.include_router(coach_router)
app.include_router(calendar_router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
