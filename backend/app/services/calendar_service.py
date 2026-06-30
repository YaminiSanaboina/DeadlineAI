"""Google Calendar integration service.

This module handles:
- OAuth 2.0 authentication with Google
- Fetching calendar events
- Creating/updating events
- Detecting busy/free time
- Preventing scheduling conflicts
- Token management and refresh
"""

from __future__ import annotations

import os
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional
import pickle

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.api_python_client import discovery

from app.schemas.calendar import (
    GoogleEvent,
    CalendarEventRequest,
    AvailabilitySlot,
    CalendarAvailabilityResponse,
)

logger = logging.getLogger(__name__)

# Google Calendar API scopes
SCOPES = ["https://www.googleapis.com/auth/calendar"]


class CalendarServiceError(Exception):
    """Base exception for calendar service errors."""
    pass


class TokenExpiredError(CalendarServiceError):
    """Raised when OAuth token has expired and cannot be refreshed."""
    pass


class EventConflictError(CalendarServiceError):
    """Raised when an event cannot be created due to scheduling conflict."""
    pass


class GoogleCalendarService:
    """
    Manage Google Calendar operations with OAuth 2.0 authentication.

    This service handles token management, event fetching, creation,
    and availability analysis for AI scheduling integration.
    """

    def __init__(self):
        """Initialize the calendar service with Google API credentials."""
        self.service = None
        self.credentials = None
        self.credentials_file = os.getenv("GOOGLE_CREDENTIALS_FILE", "credentials.json")
        self.token_file = os.getenv("GOOGLE_TOKEN_PICKLE", "token.pickle")

    def get_auth_url(self) -> str:
        """
        Generate OAuth authentication URL for user to authorize calendar access.

        Returns
        -------
        str
            Authorization URL that redirects to callback endpoint
        """
        try:
            flow = InstalledAppFlow.from_client_secrets_file(
                self.credentials_file,
                SCOPES,
                redirect_uri="http://localhost:3000/oauth/calendar/callback"
            )
            auth_url, state = flow.authorization_url(access_type="offline", prompt="consent")
            return auth_url
        except FileNotFoundError:
            logger.error(f"Credentials file not found: {self.credentials_file}")
            raise CalendarServiceError(
                "Google credentials file not configured. "
                "Download OAuth 2.0 credentials from Google Cloud Console."
            )
        except Exception as e:
            logger.error(f"Failed to generate auth URL: {e}")
            raise CalendarServiceError(f"Failed to generate authentication URL: {e}")

    def authenticate_from_code(self, auth_code: str) -> dict:
        """
        Exchange authorization code for access/refresh tokens.

        Parameters
        ----------
        auth_code : str
            Authorization code from OAuth callback

        Returns
        -------
        dict
            Token information including access_token and refresh_token
        """
        try:
            flow = InstalledAppFlow.from_client_secrets_file(
                self.credentials_file,
                SCOPES,
                redirect_uri="http://localhost:3000/oauth/calendar/callback"
            )
            self.credentials = flow.run_local_server(port=0, authorization_prompt_message="")
            self._save_credentials()

            return {
                "access_token": self.credentials.token,
                "refresh_token": self.credentials.refresh_token,
                "expires_at": self.credentials.expiry.isoformat() if self.credentials.expiry else None,
            }
        except Exception as e:
            logger.error(f"Failed to authenticate from code: {e}")
            raise CalendarServiceError(f"Authentication failed: {e}")

    def load_credentials(self, token_dict: dict) -> bool:
        """
        Load credentials from stored token dictionary.

        Parameters
        ----------
        token_dict : dict
            Dictionary containing access_token, refresh_token, and expires_at

        Returns
        -------
        bool
            True if credentials loaded and valid, False otherwise
        """
        try:
            self.credentials = Credentials(
                token=token_dict.get("access_token"),
                refresh_token=token_dict.get("refresh_token"),
                token_uri="https://oauth2.googleapis.com/token",
                client_id=os.getenv("GOOGLE_CLIENT_ID"),
                client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
            )

            # Refresh if expired
            if self.credentials.expired:
                self._refresh_credentials()

            return True
        except Exception as e:
            logger.error(f"Failed to load credentials: {e}")
            return False

    def _refresh_credentials(self) -> None:
        """Refresh OAuth credentials using refresh token."""
        if not self.credentials or not self.credentials.refresh_token:
            raise TokenExpiredError("No refresh token available. User must re-authenticate.")

        try:
            request = Request()
            self.credentials.refresh(request)
            self._save_credentials()
            logger.info("Credentials refreshed successfully")
        except Exception as e:
            logger.error(f"Failed to refresh credentials: {e}")
            raise TokenExpiredError(f"Token refresh failed: {e}")

    def _save_credentials(self) -> None:
        """Save credentials to pickle file for later use."""
        try:
            with open(self.token_file, "wb") as token:
                pickle.dump(self.credentials, token)
        except Exception as e:
            logger.warning(f"Failed to save credentials: {e}")

    def _ensure_authenticated(self) -> None:
        """Ensure service is authenticated before making API calls."""
        if not self.credentials or not self.service:
            raise CalendarServiceError("Not authenticated. Call load_credentials first.")

    def build_service(self) -> None:
        """Build the Google Calendar API service client."""
        if not self.credentials:
            raise CalendarServiceError("Credentials not loaded. Call load_credentials first.")

        try:
            self.service = discovery.build("calendar", "v3", credentials=self.credentials)
            logger.info("Google Calendar service built successfully")
        except Exception as e:
            logger.error(f"Failed to build calendar service: {e}")
            raise CalendarServiceError(f"Failed to build calendar service: {e}")

    def get_calendar_info(self) -> dict:
        """
        Get primary calendar information.

        Returns
        -------
        dict
            Calendar ID and email address
        """
        self._ensure_authenticated()
        try:
            calendar = self.service.calendarList().get(calendarId="primary").execute()
            return {
                "calendar_id": calendar.get("id"),
                "email": calendar.get("summary"),
            }
        except Exception as e:
            logger.error(f"Failed to get calendar info: {e}")
            raise CalendarServiceError(f"Failed to fetch calendar information: {e}")

    def fetch_events(
        self,
        days_ahead: int = 30,
        calendar_id: str = "primary",
    ) -> list[GoogleEvent]:
        """
        Fetch upcoming events from Google Calendar.

        Parameters
        ----------
        days_ahead : int
            Number of days ahead to fetch events (default: 30)
        calendar_id : str
            Calendar ID to fetch from (default: primary)

        Returns
        -------
        list[GoogleEvent]
            List of upcoming calendar events
        """
        self._ensure_authenticated()
        try:
            now = datetime.now(timezone.utc)
            time_max = now + timedelta(days=days_ahead)

            events_result = self.service.events().list(
                calendarId=calendar_id,
                timeMin=now.isoformat(),
                timeMax=time_max.isoformat(),
                singleEvents=True,
                orderBy="startTime",
            ).execute()

            events = []
            for event in events_result.get("items", []):
                parsed_event = self._parse_event(event)
                events.append(parsed_event)

            logger.info(f"Fetched {len(events)} events from calendar")
            return events

        except Exception as e:
            logger.error(f"Failed to fetch events: {e}")
            raise CalendarServiceError(f"Failed to fetch calendar events: {e}")

    def _parse_event(self, event: dict) -> GoogleEvent:
        """Parse Google Calendar event to GoogleEvent schema."""
        start = event.get("start", {})
        end = event.get("end", {})

        # Handle all-day events
        is_all_day = "date" in start
        start_time = datetime.fromisoformat(
            start.get("dateTime", start.get("date"))
        ) if "dateTime" in start else datetime.fromisoformat(start.get("date"))
        end_time = datetime.fromisoformat(
            end.get("dateTime", end.get("date"))
        ) if "dateTime" in end else datetime.fromisoformat(end.get("date"))

        return GoogleEvent(
            event_id=event.get("id", ""),
            title=event.get("summary", "Untitled"),
            description=event.get("description", ""),
            start_time=start_time,
            end_time=end_time,
            is_all_day=is_all_day,
            busy=event.get("transparency", "opaque") == "opaque",
            location=event.get("location", ""),
            attendees=[a.get("email") for a in event.get("attendees", [])],
        )

    def detect_busy_slots(
        self,
        events: list[GoogleEvent],
    ) -> list[dict]:
        """
        Identify busy time slots from events.

        Parameters
        ----------
        events : list[GoogleEvent]
            List of calendar events

        Returns
        -------
        list[dict]
            List of busy slots with start_time and end_time
        """
        busy_slots = []
        for event in events:
            if event.busy:
                busy_slots.append({
                    "start_time": event.start_time.isoformat(),
                    "end_time": event.end_time.isoformat(),
                    "title": event.title,
                })
        return sorted(busy_slots, key=lambda x: x["start_time"])

    def find_available_slots(
        self,
        events: list[GoogleEvent],
        duration_hours: float = 1.0,
        days_ahead: int = 30,
        work_start_hour: int = 9,
        work_end_hour: int = 17,
    ) -> CalendarAvailabilityResponse:
        """
        Find available time slots for scheduling.

        Parameters
        ----------
        events : list[GoogleEvent]
            Calendar events to analyze
        duration_hours : float
            Minimum duration for available slot in hours
        days_ahead : int
            Number of days to analyze
        work_start_hour : int
            Start of work day (hour in 24-hour format)
        work_end_hour : int
            End of work day (hour in 24-hour format)

        Returns
        -------
        CalendarAvailabilityResponse
            Available time slots and summary statistics
        """
        available_slots = []
        total_available_hours = 0
        now = datetime.now(timezone.utc)
        analyzed_until = now + timedelta(days=days_ahead)

        # Sort events by start time
        sorted_events = sorted(
            [e for e in events if e.busy],
            key=lambda e: e.start_time
        )

        current_time = now.replace(hour=work_start_hour, minute=0, second=0, microsecond=0)

        for event in sorted_events:
            # If current time is before event start, we have a free slot
            if current_time < event.start_time:
                slot_duration = (event.start_time - current_time).total_seconds() / 3600
                if slot_duration >= duration_hours:
                    available_slots.append(
                        AvailabilitySlot(
                            start_time=current_time,
                            end_time=event.start_time,
                            duration_hours=slot_duration,
                        )
                    )
                    total_available_hours += slot_duration

            # Move current time to after the event
            current_time = max(event.end_time, current_time)

        # Add slot at end of work day if available
        end_of_day = now.replace(hour=work_end_hour, minute=0, second=0, microsecond=0)
        if current_time < end_of_day:
            slot_duration = (end_of_day - current_time).total_seconds() / 3600
            if slot_duration >= duration_hours:
                available_slots.append(
                    AvailabilitySlot(
                        start_time=current_time,
                        end_time=end_of_day,
                        duration_hours=slot_duration,
                    )
                )
                total_available_hours += slot_duration

        return CalendarAvailabilityResponse(
            available_slots=available_slots,
            total_available_hours=total_available_hours,
            analyzed_until=analyzed_until,
        )

    def create_event(
        self,
        event_request: CalendarEventRequest,
        check_conflicts: bool = True,
    ) -> dict:
        """
        Create an event in Google Calendar.

        Parameters
        ----------
        event_request : CalendarEventRequest
            Event details to create
        check_conflicts : bool
            Whether to check for conflicts before creating

        Returns
        -------
        dict
            Created event with event_id

        Raises
        ------
        EventConflictError
            If conflict detected and check_conflicts is True
        """
        self._ensure_authenticated()

        # Check for conflicts
        if check_conflicts:
            self._check_event_conflict(event_request)

        try:
            event = {
                "summary": event_request.title,
                "description": event_request.description,
                "start": {
                    "dateTime": event_request.start_time.isoformat(),
                    "timeZone": "UTC",
                },
                "end": {
                    "dateTime": event_request.end_time.isoformat(),
                    "timeZone": "UTC",
                },
                "transparency": "opaque" if event_request.busy else "transparent",
                "location": event_request.location or "",
            }

            created_event = self.service.events().insert(
                calendarId=event_request.calendar_id,
                body=event,
            ).execute()

            logger.info(f"Event created: {created_event.get('id')}")
            return {
                "event_id": created_event.get("id"),
                "title": created_event.get("summary"),
                "start_time": created_event.get("start", {}).get("dateTime"),
            }

        except Exception as e:
            logger.error(f"Failed to create event: {e}")
            raise CalendarServiceError(f"Failed to create event: {e}")

    def _check_event_conflict(self, event_request: CalendarEventRequest) -> None:
        """Check if event conflicts with existing calendar events."""
        try:
            existing_events = self.fetch_events(
                days_ahead=365,
                calendar_id=event_request.calendar_id
            )

            for existing in existing_events:
                if existing.busy and self._events_overlap(event_request, existing):
                    raise EventConflictError(
                        f"Conflict with existing event: {existing.title} "
                        f"({existing.start_time} - {existing.end_time})"
                    )
        except EventConflictError:
            raise
        except Exception as e:
            logger.warning(f"Failed to check conflicts: {e}")

    def _events_overlap(
        self,
        event1: CalendarEventRequest,
        event2: GoogleEvent,
    ) -> bool:
        """Check if two events overlap in time."""
        return not (event1.end_time <= event2.start_time or event1.start_time >= event2.end_time)

    def update_event(
        self,
        event_id: str,
        event_request: CalendarEventRequest,
        calendar_id: str = "primary",
    ) -> dict:
        """
        Update an existing calendar event.

        Parameters
        ----------
        event_id : str
            ID of the event to update
        event_request : CalendarEventRequest
            Updated event details
        calendar_id : str
            Calendar ID containing the event

        Returns
        -------
        dict
            Updated event details
        """
        self._ensure_authenticated()
        try:
            event = {
                "summary": event_request.title,
                "description": event_request.description,
                "start": {
                    "dateTime": event_request.start_time.isoformat(),
                    "timeZone": "UTC",
                },
                "end": {
                    "dateTime": event_request.end_time.isoformat(),
                    "timeZone": "UTC",
                },
                "transparency": "opaque" if event_request.busy else "transparent",
                "location": event_request.location or "",
            }

            updated_event = self.service.events().update(
                calendarId=calendar_id,
                eventId=event_id,
                body=event,
            ).execute()

            logger.info(f"Event updated: {event_id}")
            return {"event_id": updated_event.get("id")}

        except Exception as e:
            logger.error(f"Failed to update event: {e}")
            raise CalendarServiceError(f"Failed to update event: {e}")

    def delete_event(
        self,
        event_id: str,
        calendar_id: str = "primary",
    ) -> None:
        """
        Delete an event from Google Calendar.

        Parameters
        ----------
        event_id : str
            ID of event to delete
        calendar_id : str
            Calendar ID containing the event
        """
        self._ensure_authenticated()
        try:
            self.service.events().delete(
                calendarId=calendar_id,
                eventId=event_id,
            ).execute()
            logger.info(f"Event deleted: {event_id}")
        except Exception as e:
            logger.error(f"Failed to delete event: {e}")
            raise CalendarServiceError(f"Failed to delete event: {e}")


# Module-level instance for dependency injection
calendar_service = GoogleCalendarService()
