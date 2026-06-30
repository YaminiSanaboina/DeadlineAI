# Google Calendar API Reference

## Base URL
```
http://localhost:8000/calendar
```

## Authentication
All endpoints require a `user_id` query parameter to identify the user.

## Endpoints

### OAuth & Connection

#### GET /auth/url
Get the Google OAuth authentication URL.

**Query Parameters**
- None

**Response**
```json
{
  "auth_url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=..."
}
```

**Example**
```bash
curl http://localhost:8000/calendar/auth/url
```

---

#### POST /auth/callback
Handle OAuth callback and store tokens for the user.

**Query Parameters**
- `code` (string, required): OAuth authorization code from Google
- `user_id` (string, required): Unique user identifier

**Response**
```json
{
  "status": "connected",
  "calendar_id": "user@gmail.com",
  "email": "user@gmail.com",
  "next_sync_time": "2024-12-30T14:30:00"
}
```

**Example**
```bash
curl -X POST "http://localhost:8000/calendar/auth/callback?code=4/xxx&user_id=user123"
```

---

#### GET /status
Check if calendar is connected for a user.

**Query Parameters**
- `user_id` (string, required): User identifier

**Response**
```json
{
  "connected": true,
  "user_id": "user123"
}
```

**Example**
```bash
curl "http://localhost:8000/calendar/status?user_id=user123"
```

---

#### POST /disconnect
Disconnect calendar and remove stored tokens.

**Query Parameters**
- `user_id` (string, required): User identifier

**Response**
```json
{
  "status": "disconnected",
  "message": "Calendar disconnected for user user123"
}
```

**Example**
```bash
curl -X POST "http://localhost:8000/calendar/disconnect?user_id=user123"
```

---

### Events

#### GET /events
Fetch upcoming calendar events.

**Query Parameters**
- `user_id` (string, required): User identifier
- `days_ahead` (integer, optional, default: 30): Number of days ahead to fetch (1-365)

**Response**
```json
{
  "events": [
    {
      "event_id": "event123",
      "title": "Team Meeting",
      "description": "Weekly sync",
      "start_time": "2024-12-30T14:00:00+00:00",
      "end_time": "2024-12-30T15:00:00+00:00",
      "is_all_day": false,
      "busy": true,
      "location": "Room 101",
      "attendees": ["colleague@company.com"]
    }
  ],
  "total_events": 15,
  "synced_at": "2024-12-30T14:15:00+00:00",
  "busy_slots": [
    {
      "start_time": "2024-12-30T14:00:00+00:00",
      "end_time": "2024-12-30T15:00:00+00:00",
      "title": "Team Meeting"
    }
  ]
}
```

**Example**
```bash
curl "http://localhost:8000/calendar/events?user_id=user123&days_ahead=30"
```

---

#### GET /availability
Find available time slots in the calendar.

**Query Parameters**
- `user_id` (string, required): User identifier
- `duration_hours` (float, optional, default: 1.0): Minimum slot duration in hours (0-24)
- `days_ahead` (integer, optional, default: 30): Days to analyze (1-365)
- `work_start_hour` (integer, optional, default: 9): Work day start hour (0-23)
- `work_end_hour` (integer, optional, default: 17): Work day end hour (0-23)

**Response**
```json
{
  "available_slots": [
    {
      "start_time": "2024-12-30T09:00:00+00:00",
      "end_time": "2024-12-30T11:00:00+00:00",
      "duration_hours": 2.0
    },
    {
      "start_time": "2024-12-30T15:30:00+00:00",
      "end_time": "2024-12-30T17:00:00+00:00",
      "duration_hours": 1.5
    }
  ],
  "total_available_hours": 8.5,
  "analyzed_until": "2025-01-28T00:00:00+00:00"
}
```

**Example**
```bash
curl "http://localhost:8000/calendar/availability?user_id=user123&duration_hours=1.5&days_ahead=7"
```

---

#### POST /events
Create a single event in Google Calendar.

**Query Parameters**
- `user_id` (string, required): User identifier
- `check_conflicts` (boolean, optional, default: true): Check for scheduling conflicts

**Request Body**
```json
{
  "title": "Study Session",
  "description": "Focused study time",
  "start_time": "2024-12-30T14:00:00+00:00",
  "end_time": "2024-12-30T16:00:00+00:00",
  "busy": true,
  "location": "Library",
  "calendar_id": "primary"
}
```

**Response**
```json
{
  "event_id": "event_abc123",
  "title": "Study Session",
  "start_time": "2024-12-30T14:00:00+00:00"
}
```

**Error Response (409 Conflict)**
```json
{
  "detail": "Scheduling conflict: Conflict with existing event: Team Meeting (14:00 - 15:00)"
}
```

**Example**
```bash
curl -X POST "http://localhost:8000/calendar/events?user_id=user123&check_conflicts=true" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Study Session",
    "start_time": "2024-12-30T14:00:00+00:00",
    "end_time": "2024-12-30T16:00:00+00:00",
    "busy": true
  }'
```

---

#### PUT /events/{event_id}
Update an existing calendar event.

**Path Parameters**
- `event_id` (string): Event ID to update

**Query Parameters**
- `user_id` (string, required): User identifier

**Request Body**
```json
{
  "title": "Updated Study Session",
  "description": "Updated description",
  "start_time": "2024-12-30T15:00:00+00:00",
  "end_time": "2024-12-30T17:00:00+00:00",
  "busy": true,
  "calendar_id": "primary"
}
```

**Response**
```json
{
  "event_id": "event_abc123"
}
```

**Example**
```bash
curl -X PUT "http://localhost:8000/calendar/events/event_abc123?user_id=user123" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Study Session",
    "start_time": "2024-12-30T15:00:00+00:00",
    "end_time": "2024-12-30T17:00:00+00:00"
  }'
```

---

#### DELETE /events/{event_id}
Delete a calendar event.

**Path Parameters**
- `event_id` (string): Event ID to delete

**Query Parameters**
- `user_id` (string, required): User identifier

**Response**
```json
{
  "status": "deleted",
  "event_id": "event_abc123"
}
```

**Example**
```bash
curl -X DELETE "http://localhost:8000/calendar/events/event_abc123?user_id=user123"
```

---

### AI Schedule

#### POST /ai-schedule
Insert multiple AI-generated events to Google Calendar.

**Query Parameters**
- `user_id` (string, required): User identifier

**Request Body**
```json
{
  "events": [
    {
      "title": "AI Study Session - Mathematics",
      "description": "AI-generated focused study session",
      "start_time": "2024-12-30T09:00:00+00:00",
      "end_time": "2024-12-30T11:00:00+00:00",
      "busy": true,
      "calendar_id": "primary"
    },
    {
      "title": "AI Study Session - Physics",
      "description": "AI-generated focused study session",
      "start_time": "2024-12-30T14:00:00+00:00",
      "end_time": "2024-12-30T16:00:00+00:00",
      "busy": true,
      "calendar_id": "primary"
    }
  ],
  "create_only_if_free": true,
  "calendar_id": "primary"
}
```

**Response**
```json
{
  "inserted_count": 1,
  "failed_count": 1,
  "conflicts": [
    {
      "event_title": "AI Study Session - Physics",
      "start_time": "2024-12-30T14:00:00+00:00",
      "reason": "Conflict with existing event: Team Meeting (14:00 - 15:00)"
    }
  ],
  "event_ids": ["event_xyz789"]
}
```

**Example**
```bash
curl -X POST "http://localhost:8000/calendar/ai-schedule?user_id=user123" \
  -H "Content-Type: application/json" \
  -d '{
    "events": [
      {
        "title": "Study Session 1",
        "start_time": "2024-12-30T09:00:00+00:00",
        "end_time": "2024-12-30T11:00:00+00:00",
        "busy": true
      }
    ],
    "create_only_if_free": true
  }'
```

---

## Data Types

### GoogleEvent
```json
{
  "event_id": "string",
  "title": "string",
  "description": "string",
  "start_time": "ISO 8601 datetime",
  "end_time": "ISO 8601 datetime",
  "is_all_day": "boolean",
  "busy": "boolean",
  "location": "string",
  "attendees": ["string"]
}
```

### CalendarEventRequest
```json
{
  "title": "string (required)",
  "description": "string (optional)",
  "start_time": "ISO 8601 datetime (required)",
  "end_time": "ISO 8601 datetime (required)",
  "busy": "boolean (default: true)",
  "location": "string (optional)",
  "calendar_id": "string (default: 'primary')"
}
```

### AvailabilitySlot
```json
{
  "start_time": "ISO 8601 datetime",
  "end_time": "ISO 8601 datetime",
  "duration_hours": "float"
}
```

---

## Error Handling

### Common HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Event created successfully |
| 400 | Bad Request | Invalid parameters (e.g., start_time > end_time) |
| 401 | Unauthorized | Calendar not connected, token expired |
| 409 | Conflict | Event conflicts with existing calendar events |
| 500 | Server Error | Google API error, token refresh failed |

### Error Response Format
```json
{
  "detail": "Error message describing what went wrong"
}
```

### Example Error Responses

**Calendar Not Connected (401)**
```json
{
  "detail": "Calendar not connected. Please authenticate first."
}
```

**Event Conflict (409)**
```json
{
  "detail": "Scheduling conflict: Conflict with existing event: Team Meeting (14:00 - 15:00)"
}
```

**Token Expired (401)**
```json
{
  "detail": "Calendar session expired. Please reconnect."
}
```

---

## Rate Limiting

- No hard rate limit implemented (future enhancement)
- Recommended: Sync interval of 5 minutes minimum
- Google Calendar API: 1 million queries per day per project

---

## Best Practices

### 1. Efficient Syncing
- Use `days_ahead` parameter to limit data fetched
- Cache results locally when possible
- Implement exponential backoff for retries

### 2. Error Handling
- Always check connection status before operations
- Handle token expiration gracefully
- Provide user-friendly error messages

### 3. User Experience
- Show loading states during sync
- Batch operations when creating multiple events
- Provide clear feedback on conflicts

### 4. Performance
- Use availability endpoint before bulk event creation
- Limit events returned per request (pagination)
- Cache calendar status for 30 seconds minimum

### 5. Security
- Never expose access tokens to frontend
- Always validate user_id parameter
- Use HTTPS in production
- Implement rate limiting in production

---

## Integration Examples

### Example 1: Full Calendar Sync & AI Schedule

```python
import requests

user_id = "user123"
base_url = "http://localhost:8000/calendar"

# 1. Check connection
status = requests.get(
    f"{base_url}/status",
    params={"user_id": user_id}
).json()

if not status["connected"]:
    # Redirect to OAuth
    auth_url = requests.get(f"{base_url}/auth/url").json()
    print(f"Authenticate at: {auth_url['auth_url']}")
else:
    # 2. Fetch calendar events
    sync = requests.get(
        f"{base_url}/events",
        params={"user_id": user_id, "days_ahead": 30}
    ).json()
    
    # 3. Check availability
    avail = requests.get(
        f"{base_url}/availability",
        params={
            "user_id": user_id,
            "duration_hours": 2.0,
            "days_ahead": 30
        }
    ).json()
    
    # 4. Create AI events in available slots
    ai_events = [
        {
            "title": f"Study Session {i}",
            "start_time": slot["start_time"],
            "end_time": slot["end_time"],
            "busy": True
        }
        for i, slot in enumerate(avail["available_slots"][:5])
    ]
    
    result = requests.post(
        f"{base_url}/ai-schedule",
        params={"user_id": user_id},
        json={"events": ai_events, "create_only_if_free": True}
    ).json()
    
    print(f"Inserted: {result['inserted_count']}")
    print(f"Conflicts: {result['failed_count']}")
```

### Example 2: React Component Usage

```typescript
import { useCalendar } from '../hooks/useCalendar'

export function CalendarWidget() {
  const {
    isConnected,
    events,
    availableSlots,
    connect,
    syncCalendar,
  } = useCalendar({ userId: 'user123' })

  if (!isConnected) {
    return <button onClick={() => connect()}>Connect Calendar</button>
  }

  return (
    <div>
      <button onClick={() => syncCalendar()}>Sync Events</button>
      <ul>
        {events.map((e) => (
          <li key={e.event_id}>{e.title}</li>
        ))}
      </ul>
      <h3>Available Slots ({availableSlots.length})</h3>
      <ul>
        {availableSlots.map((slot, i) => (
          <li key={i}>{slot.start_time} - {slot.duration_hours}h</li>
        ))}
      </ul>
    </div>
  )
}
```

---

## Troubleshooting

### "Calendar not connected" Error
- User must authenticate first via OAuth
- Check if user_id parameter is correct
- Verify tokens are stored in backend

### "Token expired" Error
- Backend should auto-refresh (check logs)
- If auto-refresh fails, user must re-authenticate
- Check Google OAuth client credentials

### "Scheduling conflict" Error
- Event overlaps with existing calendar event
- Try with different time slot
- Or use `check_conflicts=false` to force creation

### "Invalid Request" Error
- Check parameter formats (ISO 8601 for dates)
- Ensure required fields are provided
- Verify start_time < end_time

---

## Support

For issues, refer to:
- [CALENDAR_INTEGRATION.md](./CALENDAR_INTEGRATION.md) - Implementation guide
- [ENV_GUIDE.md](./ENV_GUIDE.md) - Configuration and troubleshooting
- [Google Calendar API Docs](https://developers.google.com/calendar)
