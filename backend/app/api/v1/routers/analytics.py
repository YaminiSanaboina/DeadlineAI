from fastapi import APIRouter

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("")
def get_analytics() -> dict:
    return {
        "productivity": 76,
        "completion_rate": 82,
        "focus_time": "6h 40m",
        "prediction_confidence": 94,
        "trend": [
            {"name": "Jan", "focus": 4.2, "completion": 72},
            {"name": "Feb", "focus": 5.2, "completion": 79},
            {"name": "Mar", "focus": 5.8, "completion": 84},
            {"name": "Apr", "focus": 6.4, "completion": 88},
            {"name": "May", "focus": 7.1, "completion": 91},
        ],
    }
