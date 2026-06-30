from fastapi import APIRouter

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("")
def list_tasks() -> list[dict]:
    return [
        {
            "id": "task-1",
            "title": "Finalize presentation deck",
            "description": "Deliver the key slides and rehearsal notes.",
            "priority": "high",
            "status": "in-progress",
            "due_days": 1,
            "estimated_hours": 3.5,
        },
        {
            "id": "task-2",
            "title": "Prepare interview answers",
            "description": "Refine concise stories and examples.",
            "priority": "medium",
            "status": "todo",
            "due_days": 2,
            "estimated_hours": 2.0,
        },
        {
            "id": "task-3",
            "title": "Review roadmap notes",
            "description": "Capture follow-up actions for the week.",
            "priority": "low",
            "status": "todo",
            "due_days": 4,
            "estimated_hours": 1.5,
        },
    ]

