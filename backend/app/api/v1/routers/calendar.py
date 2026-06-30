from fastapi import APIRouter, Query

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/auth/url")
def get_auth_url() -> dict:
    return {"auth_url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=demo"}


@router.get("/status")
def get_status(user_id: str = Query("current-user")) -> dict:
    return {"connected": False, "user_id": user_id}


@router.get("/events")
def get_events(user_id: str = Query("current-user"), days_ahead: int = 30) -> dict:
    return {
        "events": [
            {
                "event_id": "evt-1",
                "title": "Interview prep",
                "description": "Practice answers and refine delivery.",
                "start_time": "2026-06-30T10:00:00Z",
                "end_time": "2026-06-30T11:00:00Z",
                "is_all_day": False,
                "busy": True,
                "location": "Remote",
            }
        ],
        "total_events": 1,
        "synced_at": "2026-06-30T00:00:00Z",
        "busy_slots": [{"start_time": "2026-06-30T10:00:00Z", "end_time": "2026-06-30T11:00:00Z", "title": "Interview prep"}],
    }


@router.get("/availability")
def get_availability(
    user_id: str = Query("current-user"),
    duration_hours: float = 1.0,
    days_ahead: int = 30,
    work_start_hour: int = 9,
    work_end_hour: int = 17,
) -> dict:
    return {
        "available_slots": [
            {
                "start_time": "2026-06-30T13:00:00Z",
                "end_time": "2026-06-30T14:00:00Z",
                "duration_hours": 1.0,
            }
        ],
        "total_available_hours": 1.0,
        "analyzed_until": "2026-06-30T23:59:59Z",
    }


@router.post("/auth/callback")
def connect_calendar(code: str | None = None, user_id: str = Query("current-user")) -> dict:
    return {"connected": True, "user_id": user_id, "code": code}


@router.post("/disconnect")
def disconnect_calendar(user_id: str = Query("current-user")) -> dict:
    return {"connected": False, "user_id": user_id}

