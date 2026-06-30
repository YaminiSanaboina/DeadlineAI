"""FastAPI router for Google Calendar endpoints.

This module provides REST API endpoints for:
- OAuth authentication and callback
- Fetching calendar events
- Creating AI-generated events
- Detecting availability
- Syncing calendar state
- Disconnecting calendar
"""

from __future__ import annotations

import logging
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, Depends
from fastapi.responses import RedirectResponse

from app.schemas.calendar import (
    GoogleEvent,
    CalendarEventRequest,
    CalendarConnectionResponse,
    CalendarSyncRequest,
    CalendarSyncResponse,
    CalendarAvailabilityResponse,
    AIScheduleInsertRequest,
    AIScheduleInsertResponse,
    CalendarDisconnectResponse,
)
from app.services.calendar_service import (
    GoogleCalendarService,
    CalendarServiceError,
    TokenExpiredError,
    EventConflictError,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/calendar", tags=["calendar"])

# In-memory token store (replace with database in production)
user_tokens: dict[str, dict] = {}


# Dependency to get calendar service with user credentials
def get_calendar_service(user_id: str = Query(..., description="User ID")) -> GoogleCalendarService:
    """Get calendar service with user credentials loaded."""
    service = GoogleCalendarService()

    if user_id not in user_tokens:
        raise HTTPException(status_code=401, detail="Calendar not connected. Please authenticate first.")

    try:
        if not service.load_credentials(user_tokens[user_id]):
            raise HTTPException(status_code=401, detail="Failed to load credentials.")
        service.build_service()
        return service
    except TokenExpiredError as e:
        logger.error(f"Token expired for user {user_id}: {e}")
        raise HTTPException(status_code=401, detail="Calendar session expired. Please reconnect.")
    except CalendarServiceError as e:
        logger.error(f"Calendar service error: {e}")
        raise HTTPException(status_code=500, detail="Calendar service error.")


@router.get("/auth/url", response_model=dict)
def get_auth_url() -> dict:
    """
    Get Google OAuth authentication URL.

    Returns
    -------
    dict
        OAuth authorization URL for frontend redirect
    """
    try:
        service = GoogleCalendarService()
        auth_url = service.get_auth_url()
        return {"auth_url": auth_url}
    except CalendarServiceError as e:
        logger.error(f"Failed to get auth URL: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/auth/callback")
def auth_callback(
    code: str = Query(..., description="OAuth authorization code"),
    user_id: str = Query(..., description="User ID"),
) -> dict:
    """
    Handle OAuth callback and store tokens.

    Parameters
    ----------
    code : str
        Authorization code from Google OAuth
    user_id : str
        ID of the user authenticating

    Returns
    -------
    dict
        Connection status and calendar information
    """
    try:
        service = GoogleCalendarService()
        tokens = service.authenticate_from_code(code)
        service.build_service()

        # Store tokens for user
        user_tokens[user_id] = tokens

        # Get calendar info
        cal_info = service.get_calendar_info()

        return {
            "status": "connected",
            "calendar_id": cal_info.get("calendar_id"),
            "email": cal_info.get("email"),
            "next_sync_time": (datetime.utcnow() + timedelta(seconds=30)).isoformat(),
        }

    except CalendarServiceError as e:
        logger.error(f"Authentication failed: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error in auth callback: {e}")
        raise HTTPException(status_code=500, detail="Authentication failed")


@router.get("/events", response_model=CalendarSyncResponse)
def get_calendar_events(
    user_id: str = Query(..., description="User ID"),
    days_ahead: int = Query(30, ge=1, le=365, description="Days ahead to fetch"),
    service: GoogleCalendarService = Depends(get_calendar_service),
) -> CalendarSyncResponse:
    """
    Fetch upcoming events from Google Calendar.

    Parameters
    ----------
    user_id : str
        User ID
    days_ahead : int
        Number of days ahead to fetch events
    service : GoogleCalendarService
        Calendar service with authenticated credentials

    Returns
    -------
    CalendarSyncResponse
        List of events and busy time slots
    """
    try:
        events = service.fetch_events(days_ahead=days_ahead)
        busy_slots = service.detect_busy_slots(events)

        return CalendarSyncResponse(
            events=events,
            total_events=len(events),
            synced_at=datetime.utcnow(),
            busy_slots=busy_slots,
        )

    except CalendarServiceError as e:
        logger.error(f"Failed to fetch events: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/availability", response_model=CalendarAvailabilityResponse)
def check_availability(
    user_id: str = Query(..., description="User ID"),
    duration_hours: float = Query(1.0, gt=0, le=24, description="Minimum slot duration in hours"),
    days_ahead: int = Query(30, ge=1, le=365, description="Days ahead to analyze"),
    work_start_hour: int = Query(9, ge=0, le=23, description="Work day start hour"),
    work_end_hour: int = Query(17, ge=0, le=23, description="Work day end hour"),
    service: GoogleCalendarService = Depends(get_calendar_service),
) -> CalendarAvailabilityResponse:
    """
    Find available time slots in calendar.

    Parameters
    ----------
    user_id : str
        User ID
    duration_hours : float
        Minimum duration for available slot
    days_ahead : int
        Number of days to analyze
    work_start_hour : int
        Start of work day (0-23)
    work_end_hour : int
        End of work day (0-23)
    service : GoogleCalendarService
        Calendar service with authenticated credentials

    Returns
    -------
    CalendarAvailabilityResponse
        List of available time slots
    """
    try:
        if work_start_hour >= work_end_hour:
            raise ValueError("Work start hour must be before end hour")

        events = service.fetch_events(days_ahead=days_ahead)
        availability = service.find_available_slots(
            events=events,
            duration_hours=duration_hours,
            days_ahead=days_ahead,
            work_start_hour=work_start_hour,
            work_end_hour=work_end_hour,
        )

        return availability

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except CalendarServiceError as e:
        logger.error(f"Failed to check availability: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/events", response_model=dict)
def create_calendar_event(
    user_id: str = Query(..., description="User ID"),
    event_request: CalendarEventRequest = None,
    check_conflicts: bool = Query(True, description="Check for conflicts"),
    service: GoogleCalendarService = Depends(get_calendar_service),
) -> dict:
    """
    Create an event in Google Calendar.

    Parameters
    ----------
    user_id : str
        User ID
    event_request : CalendarEventRequest
        Event details to create
    check_conflicts : bool
        Whether to check for scheduling conflicts
    service : GoogleCalendarService
        Calendar service with authenticated credentials

    Returns
    -------
    dict
        Created event ID and details
    """
    if not event_request:
        raise HTTPException(status_code=400, detail="Event details required")

    try:
        result = service.create_event(event_request, check_conflicts=check_conflicts)
        return result

    except EventConflictError as e:
        raise HTTPException(status_code=409, detail=f"Scheduling conflict: {str(e)}")
    except CalendarServiceError as e:
        logger.error(f"Failed to create event: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/ai-schedule", response_model=AIScheduleInsertResponse)
def insert_ai_schedule(
    user_id: str = Query(..., description="User ID"),
    request: AIScheduleInsertRequest = None,
    service: GoogleCalendarService = Depends(get_calendar_service),
) -> AIScheduleInsertResponse:
    """
    Insert AI-generated study/work sessions to Google Calendar.

    This endpoint creates multiple events, optionally checking for conflicts.

    Parameters
    ----------
    user_id : str
        User ID
    request : AIScheduleInsertRequest
        List of events to insert and options
    service : GoogleCalendarService
        Calendar service with authenticated credentials

    Returns
    -------
    AIScheduleInsertResponse
        Summary of inserted events and conflicts
    """
    if not request or not request.events:
        raise HTTPException(status_code=400, detail="At least one event required")

    inserted_count = 0
    failed_count = 0
    conflicts = []
    event_ids = []

    for event_req in request.events:
        try:
            result = service.create_event(event_req, check_conflicts=request.create_only_if_free)
            inserted_count += 1
            event_ids.append(result.get("event_id"))

        except EventConflictError as e:
            failed_count += 1
            conflicts.append({
                "event_title": event_req.title,
                "start_time": event_req.start_time.isoformat(),
                "reason": str(e),
            })
            logger.warning(f"Failed to insert event '{event_req.title}': {e}")

        except CalendarServiceError as e:
            failed_count += 1
            logger.error(f"Error inserting event: {e}")

    logger.info(f"AI schedule insert: {inserted_count} inserted, {failed_count} failed")

    return AIScheduleInsertResponse(
        inserted_count=inserted_count,
        failed_count=failed_count,
        conflicts=conflicts,
        event_ids=event_ids,
    )


@router.put("/events/{event_id}", response_model=dict)
def update_calendar_event(
    event_id: str,
    user_id: str = Query(..., description="User ID"),
    event_request: CalendarEventRequest = None,
    service: GoogleCalendarService = Depends(get_calendar_service),
) -> dict:
    """
    Update an existing calendar event.

    Parameters
    ----------
    event_id : str
        ID of event to update
    user_id : str
        User ID
    event_request : CalendarEventRequest
        Updated event details
    service : GoogleCalendarService
        Calendar service with authenticated credentials

    Returns
    -------
    dict
        Updated event details
    """
    if not event_request:
        raise HTTPException(status_code=400, detail="Event details required")

    try:
        result = service.update_event(event_id, event_request)
        return result

    except CalendarServiceError as e:
        logger.error(f"Failed to update event: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/events/{event_id}", response_model=dict)
def delete_calendar_event(
    event_id: str,
    user_id: str = Query(..., description="User ID"),
    service: GoogleCalendarService = Depends(get_calendar_service),
) -> dict:
    """
    Delete a calendar event.

    Parameters
    ----------
    event_id : str
        ID of event to delete
    user_id : str
        User ID
    service : GoogleCalendarService
        Calendar service with authenticated credentials

    Returns
    -------
    dict
        Deletion confirmation
    """
    try:
        service.delete_event(event_id)
        return {"status": "deleted", "event_id": event_id}

    except CalendarServiceError as e:
        logger.error(f"Failed to delete event: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/disconnect", response_model=CalendarDisconnectResponse)
def disconnect_calendar(
    user_id: str = Query(..., description="User ID"),
) -> CalendarDisconnectResponse:
    """
    Disconnect calendar and remove stored tokens.

    Parameters
    ----------
    user_id : str
        User ID to disconnect

    Returns
    -------
    CalendarDisconnectResponse
        Disconnection confirmation
    """
    if user_id in user_tokens:
        del user_tokens[user_id]
        logger.info(f"Calendar disconnected for user {user_id}")

    return CalendarDisconnectResponse(
        status="disconnected",
        message=f"Calendar disconnected for user {user_id}",
    )


@router.get("/status", response_model=dict)
def get_calendar_status(
    user_id: str = Query(..., description="User ID"),
) -> dict:
    """
    Check if calendar is connected for user.

    Parameters
    ----------
    user_id : str
        User ID to check

    Returns
    -------
    dict
        Connection status
    """
    connected = user_id in user_tokens
    return {
        "connected": connected,
        "user_id": user_id,
    }
