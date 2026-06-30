"""Pydantic schemas for Google Calendar integration.

This module defines request/response models for calendar operations,
including event data, OAuth tokens, and sync configurations.
"""

from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


class GoogleEvent(BaseModel):
    """Represents a Google Calendar event."""

    event_id: str = Field(..., description="Unique Google Calendar event ID")
    title: str = Field(..., description="Event title")
    description: Optional[str] = Field(default="", description="Event description")
    start_time: datetime = Field(..., description="Event start time in ISO 8601 format")
    end_time: datetime = Field(..., description="Event end time in ISO 8601 format")
    is_all_day: bool = Field(default=False, description="Whether the event is all-day")
    busy: bool = Field(default=True, description="Whether the user is marked as busy")
    location: Optional[str] = Field(default="", description="Event location")
    attendees: Optional[list[str]] = Field(default_factory=list, description="Email addresses of attendees")


class CalendarEventRequest(BaseModel):
    """Request to create or update a calendar event."""

    title: str = Field(..., description="Event title", min_length=1, max_length=500)
    description: Optional[str] = Field(default="", description="Event description", max_length=5000)
    start_time: datetime = Field(..., description="Event start time")
    end_time: datetime = Field(..., description="Event end time")
    busy: bool = Field(default=True, description="Mark user as busy")
    location: Optional[str] = Field(default="", description="Event location")
    calendar_id: str = Field(default="primary", description="Target calendar ID")


class TokenData(BaseModel):
    """Stores encrypted Google OAuth token data."""

    user_id: str = Field(..., description="User identifier")
    access_token: str = Field(..., description="Google OAuth access token (encrypted)")
    refresh_token: Optional[str] = Field(default=None, description="Google OAuth refresh token (encrypted)")
    expires_at: datetime = Field(..., description="Token expiration time")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Token creation time")


class CalendarConnectionResponse(BaseModel):
    """Response after successful calendar connection."""

    status: Literal["connected", "disconnected"] = Field(..., description="Connection status")
    calendar_id: str = Field(..., description="Primary Google Calendar ID")
    email: str = Field(..., description="Email associated with calendar")
    next_sync_time: datetime = Field(..., description="Timestamp of next sync")


class CalendarSyncRequest(BaseModel):
    """Request to sync calendar events."""

    days_ahead: int = Field(default=30, ge=1, le=365, description="Number of days ahead to fetch events")
    sync_ai_events: bool = Field(default=True, description="Whether to sync AI-generated events to calendar")


class CalendarSyncResponse(BaseModel):
    """Response from calendar sync operation."""

    events: list[GoogleEvent] = Field(default_factory=list, description="Fetched calendar events")
    total_events: int = Field(..., description="Total number of events fetched")
    synced_at: datetime = Field(default_factory=datetime.utcnow, description="Sync timestamp")
    busy_slots: list[dict[str, datetime]] = Field(
        default_factory=list,
        description="List of busy time slots (start_time, end_time)"
    )


class AvailabilitySlot(BaseModel):
    """Represents a free time slot in the calendar."""

    start_time: datetime = Field(..., description="Slot start time")
    end_time: datetime = Field(..., description="Slot end time")
    duration_hours: float = Field(..., description="Slot duration in hours", gt=0)


class CalendarAvailabilityResponse(BaseModel):
    """Response with available time slots."""

    available_slots: list[AvailabilitySlot] = Field(
        default_factory=list,
        description="List of available time slots"
    )
    total_available_hours: float = Field(..., description="Total available hours", ge=0)
    analyzed_until: datetime = Field(..., description="Date/time up to which availability was analyzed")


class AIScheduleInsertRequest(BaseModel):
    """Request to insert AI-generated schedule to Google Calendar."""

    events: list[CalendarEventRequest] = Field(
        ...,
        description="List of AI-generated events to insert",
        min_items=1
    )
    create_only_if_free: bool = Field(
        default=True,
        description="Only create events in free slots"
    )
    calendar_id: str = Field(default="primary", description="Target calendar ID")


class AIScheduleInsertResponse(BaseModel):
    """Response from inserting AI schedule."""

    inserted_count: int = Field(..., description="Number of successfully inserted events")
    failed_count: int = Field(..., description="Number of failed insertions")
    conflicts: list[dict] = Field(default_factory=list, description="Events that couldn't be inserted due to conflicts")
    event_ids: list[str] = Field(default_factory=list, description="IDs of created events")


class CalendarDisconnectResponse(BaseModel):
    """Response from disconnecting calendar."""

    status: Literal["disconnected"] = Field(..., description="Disconnection status")
    message: str = Field(..., description="Confirmation message")
