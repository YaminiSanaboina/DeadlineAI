# Google Calendar Integration - Implementation Guide

## Overview

This document provides a comprehensive guide to the Google Calendar integration in DeadlineAI. The integration enables:

- OAuth 2.0 authentication with Google
- Real-time calendar event synchronization
- Busy/free time detection
- AI-generated schedule insertion with conflict prevention
- Automatic calendar updates when user's schedule changes
- Graceful fallback if calendar is not connected

## Architecture

### Backend Stack
- **Framework**: FastAPI
- **API**: Google Calendar API v3
- **Authentication**: OAuth 2.0 with refresh tokens
- **Storage**: In-memory token cache (upgrade to database for production)

### Frontend Stack
- **Framework**: React 18+ with TypeScript
- **State Management**: TanStack React Query
- **API Client**: Axios

## File Structure

```
backend/
├── app/
│   ├── api/v1/routers/
│   │   └── calendar_router.py       # REST endpoints for calendar operations
│   ├── schemas/
│   │   └── calendar.py              # Pydantic models for calendar data
│   ├── services/
│   │   └── calendar_service.py      # Google Calendar API integration
│   └── main.py                      # Include calendar router

frontend/
├── src/
│   ├── services/
│   │   └── calendar.ts              # Calendar API client
│   ├── hooks/
│   │   └── useCalendar.tsx          # React hook for calendar management
│   └── pages/
│       └── CalendarPage.tsx         # Calendar UI component
```

## Backend Implementation

### 1. Calendar Service (`calendar_service.py`)

The `GoogleCalendarService` class provides all calendar operations:

```python
from app.services.calendar_service import GoogleCalendarService

service = GoogleCalendarService()

# Load user credentials
service.load_credentials({
    "access_token": "...",
    "refresh_token": "...",
    "expires_at": "..."
})
service.build_service()

# Fetch upcoming events
events = service.fetch_events(days_ahead=30)

# Find available time slots
availability = service.find_available_slots(
    events=events,
    duration_hours=1.0,
    work_start_hour=9,
    work_end_hour=17
)

# Create event with conflict checking
event = service.create_event(
    CalendarEventRequest(
        title="Study Session",
        start_time=datetime(...),
        end_time=datetime(...),
        busy=True
    ),
    check_conflicts=True
)
```

### 2. Calendar Router (`calendar_router.py`)

FastAPI endpoints for calendar operations:

```
GET  /calendar/auth/url              # Get OAuth URL
POST /calendar/auth/callback         # Handle OAuth callback
GET  /calendar/status                # Check connection status
GET  /calendar/events                # Fetch calendar events
GET  /calendar/availability          # Find available slots
POST /calendar/events                # Create single event
POST /calendar/ai-schedule           # Insert AI-generated schedule
PUT  /calendar/events/{event_id}     # Update event
DELETE /calendar/events/{event_id}   # Delete event
POST /calendar/disconnect            # Disconnect calendar
```

### 3. Calendar Schemas (`calendar.py`)

Pydantic models for validation and serialization:

- `GoogleEvent`: Calendar event representation
- `CalendarEventRequest`: Request to create/update events
- `TokenData`: OAuth token storage
- `CalendarSyncResponse`: Events and busy slots
- `AvailabilitySlot`: Free time slot
- `AIScheduleInsertRequest`: Batch event insertion
- `AIScheduleInsertResponse`: Insertion result summary

## Frontend Implementation

### 1. Calendar Service (`calendar.ts`)

API client for backend calendar endpoints:

```typescript
import * as calendarService from '../services/calendar'

// Connect calendar
const authUrl = await calendarService.getCalendarAuthUrl()

// Fetch events
const sync = await calendarService.fetchCalendarEvents(userId, daysAhead)

// Check availability
const availability = await calendarService.checkAvailability(
  userId,
  1.0,      // duration_hours
  30,       // days_ahead
  9,        // work_start_hour
  17        // work_end_hour
)

// Insert AI schedule
const result = await calendarService.insertAISchedule(userId, {
  events: [/* ... */],
  create_only_if_free: true
})

// Disconnect
await calendarService.disconnectCalendar(userId)
```

### 2. useCalendar Hook (`useCalendar.tsx`)

React hook for managing calendar state and operations:

```typescript
import { useCalendar } from '../hooks/useCalendar'

function MyComponent() {
  const {
    isConnected,
    isLoading,
    events,
    availableSlots,
    connect,
    syncCalendar,
    insertAISchedule,
    disconnect
  } = useCalendar({
    userId: 'user-123',
    daysAhead: 30,
    autoRefetch: true,
    refetchInterval: 5 * 60 * 1000 // 5 min
  })

  return (
    <>
      {isConnected ? (
        <button onClick={() => syncCalendar()}>Sync</button>
      ) : (
        <button onClick={() => connect()}>Connect</button>
      )}
    </>
  )
}
```

### 3. Calendar Page (`CalendarPage.tsx`)

Complete UI for calendar management:

- Connection status card
- Upcoming events list
- Available time slots
- Busy schedule breakdown
- Sync and disconnect buttons
- Toast notifications for feedback

## Integration with AI Scheduler

### Typical Workflow

```
1. User connects Google Calendar
2. Backend fetches upcoming events
3. Backend analyzes availability
4. AI generates study/work sessions
5. Calendar service checks for conflicts
6. AI schedule is inserted to calendar
7. User sees updated calendar with new sessions
```

### Example: Insert AI-Generated Schedule

```python
from app.services.calendar_service import GoogleCalendarService
from app.schemas.calendar import AIScheduleInsertRequest, CalendarEventRequest
from datetime import datetime, timedelta

# Load user credentials
service = GoogleCalendarService()
service.load_credentials(user_tokens[user_id])
service.build_service()

# Fetch current events
events = service.fetch_events(days_ahead=30)

# Find available slots
availability = service.find_available_slots(
    events=events,
    duration_hours=2.0,
    days_ahead=30
)

# Create AI-generated events
ai_events = []
for slot in availability.available_slots[:5]:  # Create in first 5 slots
    ai_events.append(CalendarEventRequest(
        title=f"AI Study Session - Mathematics",
        description="AI-generated focused study session",
        start_time=slot.start_time,
        end_time=slot.end_time,
        busy=True,
        calendar_id="primary"
    ))

# Insert all events with conflict checking
for event in ai_events:
    try:
        result = service.create_event(event, check_conflicts=True)
        print(f"Created: {result['event_id']}")
    except EventConflictError as e:
        print(f"Conflict: {e}")
```

## Token Management

### Token Lifecycle

```
1. User authorizes → Get access_token & refresh_token
2. Access token used for API calls (expires in ~1 hour)
3. On expiration → Use refresh_token to get new access_token
4. New tokens stored in database
5. If refresh fails → User must re-authenticate
```

### Automatic Token Refresh

The service automatically refreshes tokens when they expire:

```python
# In calendar_service.py
def load_credentials(self, token_dict: dict) -> bool:
    # Load credentials
    self.credentials = Credentials(...)
    
    # Auto-refresh if expired
    if self.credentials.expired:
        self._refresh_credentials()
    
    return True
```

### Error Handling

Token-related errors are caught and handled gracefully:

```python
try:
    events = service.fetch_events()
except TokenExpiredError:
    # Refresh token and retry
    # Or prompt user to re-authenticate
    logger.error("Token expired - user needs to reconnect")
```

## Conflict Detection & Prevention

### Algorithm

1. Fetch existing calendar events
2. For each AI-generated event:
   - Check if it overlaps with existing events
   - If no overlap → Create event
   - If overlap detected → Log and skip
3. Return summary of created vs. failed events

### Example Response

```json
{
  "inserted_count": 4,
  "failed_count": 1,
  "conflicts": [
    {
      "event_title": "Study Session #3",
      "start_time": "2024-12-15T14:00:00Z",
      "reason": "Conflict with existing event: Team Meeting (14:00 - 15:00)"
    }
  ],
  "event_ids": ["evt_id_1", "evt_id_2", "evt_id_3", "evt_id_4"]
}
```

## Error Handling & Fallbacks

### Graceful Degradation

If calendar is not connected, the app continues to function:

```typescript
// In CalendarPage.tsx
if (!isConnected) {
  return <EmptyState title="Connect Calendar" ... />
}

// Or in AI planner, just skip calendar sync
const events = isConnected ? await fetchCalendarEvents() : []
```

### Common Error Scenarios

| Scenario | Behavior |
|----------|----------|
| Calendar not connected | UI shows "Connect Calendar" button |
| Token expired | Auto-refresh attempted; user prompted if failed |
| Event conflict detected | Event not created; conflict logged |
| Network error | Retry with exponential backoff |
| Invalid credentials | User prompted to re-connect |

## Security Best Practices

### OAuth Tokens
- Tokens stored encrypted in backend database
- Never exposed to frontend JavaScript
- Refresh tokens used only server-side
- User can disconnect/revoke access anytime

### CORS
- Backend validates origin header
- Only allow trusted frontend domains
- Credentials are not sent in cross-origin requests

### Rate Limiting
- Implement rate limiting on calendar endpoints
- Sync interval configurable (default 5 minutes)
- Prevent excessive API calls to Google

## Performance Optimization

### Caching
- Events cached with 5-minute TTL
- Availability slots cached until next sync
- Reduce API calls to Google

### Pagination
- Limit events returned to 100 per request
- Show "View More" for additional events
- Load more on-demand

### Background Sync
- Optional: Use web workers for background sync
- Don't block UI during calendar operations
- Show loading states during sync

## Testing

### Backend Tests

```python
# Test OAuth flow
def test_oauth_authentication():
    service = GoogleCalendarService()
    url = service.get_auth_url()
    assert url.startswith("https://accounts.google.com")

# Test event creation
def test_create_event_with_conflict():
    service = GoogleCalendarService()
    service.load_credentials(mock_token)
    service.build_service()
    
    # Mock existing event
    # Try to create overlapping event
    # Assert EventConflictError raised
```

### Frontend Tests

```typescript
// Test calendar connection
test('connects to Google Calendar', async () => {
  const { result } = renderHook(() => useCalendar({ userId: 'test' }))
  
  act(() => result.current.connect())
  
  await waitFor(() => {
    expect(result.current.isConnected).toBe(true)
  })
})

// Test event fetching
test('fetches upcoming events', async () => {
  const { result } = renderHook(() => useCalendar({ userId: 'test' }))
  
  await waitFor(() => {
    expect(result.current.events.length).toBeGreaterThan(0)
  })
})
```

## Deployment Checklist

- [ ] Set up Google Cloud project with Calendar API enabled
- [ ] Download OAuth 2.0 credentials (Client ID & Secret)
- [ ] Update redirect URI in Google Cloud Console
- [ ] Configure environment variables (see ENV_GUIDE.md)
- [ ] Set up database for token storage (replace in-memory)
- [ ] Configure CORS for production domain
- [ ] Enable HTTPS only
- [ ] Test OAuth flow end-to-end
- [ ] Test calendar sync with real calendar
- [ ] Monitor token refresh errors
- [ ] Set up error logging and alerting
- [ ] Performance test with large number of events

## Monitoring & Logging

### Key Metrics
- OAuth authentication success rate
- Calendar sync success rate
- Event creation success rate
- Average response time
- Token refresh failures

### Logs to Monitor
```
ERROR: Failed to get auth URL
ERROR: Token expired for user
WARNING: Failed to check conflicts
ERROR: Failed to create event - EventConflictError
```

## Future Enhancements

- [ ] Support for multiple calendars
- [ ] Timezone-aware scheduling
- [ ] Calendar notifications/reminders
- [ ] Event categories and tags
- [ ] Collaborative scheduling
- [ ] Calendar backup and export
- [ ] Recurring event support
- [ ] Block time templates

## Support & Troubleshooting

See [ENV_GUIDE.md](./ENV_GUIDE.md) for:
- Environment variable setup
- Credential configuration
- Common errors and solutions
- Security best practices

## API Reference

See [API Documentation](./API_DOCS.md) for detailed endpoint documentation.
