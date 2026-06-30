from fastapi import APIRouter

router = APIRouter(prefix="/coach", tags=["coach"])


@router.get("")
def get_coach() -> dict:
    return {
        "summary": "You have two strong windows for deep work before the presentation deadline.",
        "suggested_prompts": [
            "Summarize the next 3 priorities.",
            "What should I do first?",
            "Help me recover momentum.",
        ],
        "messages": [
            {"id": 1, "from": "ai", "text": "You have two strong windows for deep work before the presentation deadline."},
            {"id": 2, "from": "user", "text": "Help me get faster progress."},
        ],
    }
