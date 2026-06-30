/**
 * Google Calendar API client for frontend
 *
 * Handles:
 * - OAuth authentication
 * - Event fetching and syncing
 * - Availability checking
 * - AI schedule insertion
 * - Calendar disconnect
 */

import api from './api'

const BASE_URL = 'calendar'

export interface GoogleEvent {
  event_id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  is_all_day: boolean
  busy: boolean
  location?: string
  attendees?: string[]
}

export interface CalendarEventRequest {
  title: string
  description?: string
  start_time: string
  end_time: string
  busy: boolean
  location?: string
  calendar_id?: string
}

export interface CalendarSyncResponse {
  events: GoogleEvent[]
  total_events: number
  synced_at: string
  busy_slots: Array<{ start_time: string; end_time: string; title: string }>
}

export interface AvailabilitySlot {
  start_time: string
  end_time: string
  duration_hours: number
}

export interface CalendarAvailabilityResponse {
  available_slots: AvailabilitySlot[]
  total_available_hours: number
  analyzed_until: string
}

export interface AIScheduleInsertRequest {
  events: CalendarEventRequest[]
  create_only_if_free?: boolean
  calendar_id?: string
}

export interface AIScheduleInsertResponse {
  inserted_count: number
  failed_count: number
  conflicts: Array<{
    event_title: string
    start_time: string
    reason: string
  }>
  event_ids: string[]
}

export interface CalendarStatus {
  connected: boolean
  user_id: string
}

/**
 * Get OAuth authentication URL from backend
 */
export async function getCalendarAuthUrl(): Promise<string> {
  try {
    const response = await api.get(`/${BASE_URL}/auth/url`)
    return response.data.auth_url
  } catch (error) {
    console.error('Failed to get auth URL:', error)
    throw new Error('Failed to initialize Google Calendar authentication')
  }
}

/**
 * Handle OAuth callback and connect calendar
 * Called after user authorizes app in OAuth flow
 */
export async function connectCalendar(authCode: string, userId: string): Promise<any> {
  try {
    const response = await api.post(`/${BASE_URL}/auth/callback`, null, {
      params: {
        code: authCode,
        user_id: userId,
      },
    })
    return response.data
  } catch (error) {
    console.error('Failed to connect calendar:', error)
    throw new Error('Failed to connect Google Calendar')
  }
}

/**
 * Check if calendar is connected for user
 */
export async function checkCalendarStatus(userId: string): Promise<CalendarStatus> {
  try {
    const response = await api.get(`/${BASE_URL}/status`, {
      params: { user_id: userId },
    })
    return response.data
  } catch (error) {
    console.error('Failed to check calendar status:', error)
    return { connected: false, user_id: userId }
  }
}

/**
 * Fetch upcoming calendar events
 */
export async function fetchCalendarEvents(
  userId: string,
  daysAhead: number = 30
): Promise<CalendarSyncResponse> {
  try {
    const response = await api.get(`/${BASE_URL}/events`, {
      params: {
        user_id: userId,
        days_ahead: daysAhead,
      },
    })
    return response.data
  } catch (error) {
    console.error('Failed to fetch calendar events:', error)
    throw new Error('Failed to fetch calendar events')
  }
}

/**
 * Find available time slots in calendar
 */
export async function checkAvailability(
  userId: string,
  durationHours: number = 1.0,
  daysAhead: number = 30,
  workStartHour: number = 9,
  workEndHour: number = 17
): Promise<CalendarAvailabilityResponse> {
  try {
    const response = await api.get(`/${BASE_URL}/availability`, {
      params: {
        user_id: userId,
        duration_hours: durationHours,
        days_ahead: daysAhead,
        work_start_hour: workStartHour,
        work_end_hour: workEndHour,
      },
    })
    return response.data
  } catch (error) {
    console.error('Failed to check availability:', error)
    throw new Error('Failed to check calendar availability')
  }
}

/**
 * Create a single event in Google Calendar
 */
export async function createCalendarEvent(
  userId: string,
  event: CalendarEventRequest,
  checkConflicts: boolean = true
): Promise<any> {
  try {
    const response = await api.post(`/${BASE_URL}/events`, event, {
      params: {
        user_id: userId,
        check_conflicts: checkConflicts,
      },
    })
    return response.data
  } catch (error) {
    console.error('Failed to create calendar event:', error)
    throw new Error('Failed to create calendar event')
  }
}

/**
 * Insert AI-generated study/work sessions to calendar
 * Handles multiple events at once with conflict detection
 */
export async function insertAISchedule(
  userId: string,
  request: AIScheduleInsertRequest
): Promise<AIScheduleInsertResponse> {
  try {
    const response = await api.post(`/${BASE_URL}/ai-schedule`, request, {
      params: { user_id: userId },
    })
    return response.data
  } catch (error) {
    console.error('Failed to insert AI schedule:', error)
    throw new Error('Failed to insert AI-generated schedule to calendar')
  }
}

/**
 * Update an existing calendar event
 */
export async function updateCalendarEvent(
  userId: string,
  eventId: string,
  event: CalendarEventRequest
): Promise<any> {
  try {
    const response = await api.put(`/${BASE_URL}/events/${eventId}`, event, {
      params: { user_id: userId },
    })
    return response.data
  } catch (error) {
    console.error('Failed to update calendar event:', error)
    throw new Error('Failed to update calendar event')
  }
}

/**
 * Delete a calendar event
 */
export async function deleteCalendarEvent(userId: string, eventId: string): Promise<any> {
  try {
    const response = await api.delete(`/${BASE_URL}/events/${eventId}`, {
      params: { user_id: userId },
    })
    return response.data
  } catch (error) {
    console.error('Failed to delete calendar event:', error)
    throw new Error('Failed to delete calendar event')
  }
}

/**
 * Disconnect Google Calendar
 */
export async function disconnectCalendar(userId: string): Promise<any> {
  try {
    const response = await api.post(`/${BASE_URL}/disconnect`, null, {
      params: { user_id: userId },
    })
    return response.data
  } catch (error) {
    console.error('Failed to disconnect calendar:', error)
    throw new Error('Failed to disconnect calendar')
  }
}

/**
 * Format datetime string to readable format
 */
export function formatEventTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Format duration in hours to readable format
 */
export function formatDuration(hours: number): string {
  const wholeHours = Math.floor(hours)
  const minutes = Math.round((hours - wholeHours) * 60)

  if (wholeHours === 0) return `${minutes}m`
  if (minutes === 0) return `${wholeHours}h`
  return `${wholeHours}h ${minutes}m`
}

/**
 * Check if time slot is available (not within work hours)
 */
export function isOutsideWorkHours(slot: AvailabilitySlot, workStart: number = 9, workEnd: number = 17): boolean {
  const start = new Date(slot.start_time)
  const end = new Date(slot.end_time)

  return start.getHours() < workStart || end.getHours() > workEnd
}
