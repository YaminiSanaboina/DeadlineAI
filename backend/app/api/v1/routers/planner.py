from fastapi import APIRouter

router = APIRouter(prefix="/planner", tags=["planner"])


@router.get("")
def get_planner() -> dict:
    return {
        "title": "AI Planner",
        "summary": "Your schedule is optimized for deep work and recovery.",
        "slots": [
            {"id": "slot-1", "title": "Deep Work", "time": "09:00 - 09:45"},
            {"id": "slot-2", "title": "Design Review", "time": "11:00 - 11:30"},
            {"id": "slot-3", "title": "Recovery Break", "time": "15:00 - 15:15"},
        ],
        "recommendations": [
            "Protect your strongest focus block for the presentation deck.",
            "Leave a recovery block before the afternoon review.",
        ],
    }

