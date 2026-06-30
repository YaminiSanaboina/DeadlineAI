import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useCallback } from 'react'
import * as calendarService from '../services/calendar'

export interface UseCalendarOptions {
  userId: string
  daysAhead?: number
  autoRefetch?: boolean
  refetchInterval?: number
}

/**
 * React hook for managing Google Calendar integration
 *
 * Provides:
 * - Calendar status and connection state
 * - Event fetching and syncing
 * - Availability checking
 * - AI schedule insertion
 * - Error handling and loading states
 */
export function useCalendar({ userId, daysAhead = 30, autoRefetch = true, refetchInterval = 5 * 60 * 1000 }: UseCalendarOptions) {
  const qc = useQueryClient()
  const [error, setError] = useState<string | null>(null)

  // Check calendar connection status
  const { data: status, isLoading: statusLoading, isError: statusError, refetch: refetchStatus } = useQuery({
    queryKey: ['calendar', 'status', userId],
    queryFn: () => calendarService.checkCalendarStatus(userId),
    refetchInterval: autoRefetch ? refetchInterval : false,
    retry: 0,
  })

  // Fetch calendar events
  const { data: events, isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
    queryKey: ['calendar', 'events', userId, daysAhead],
    queryFn: () => calendarService.fetchCalendarEvents(userId, daysAhead),
    enabled: status?.connected || false,
    refetchInterval: autoRefetch ? refetchInterval : false,
  })

  // Check availability
  const {
    data: availability,
    isLoading: availabilityLoading,
    refetch: refetchAvailability,
  } = useQuery({
    queryKey: ['calendar', 'availability', userId, daysAhead],
    queryFn: () =>
      calendarService.checkAvailability(userId, 1.0, daysAhead, 9, 17),
    enabled: status?.connected || false,
  })

  // Initiate OAuth flow
  const connectMutation = useMutation({
    mutationFn: async () => {
      const authUrl = await calendarService.getCalendarAuthUrl()
      // Open OAuth in popup window
      const popup = window.open(authUrl, 'google-calendar-auth', 'width=500,height=600')
      return new Promise((resolve, reject) => {
        const checkPopup = setInterval(() => {
          try {
            if (popup?.closed) {
              clearInterval(checkPopup)
              // Wait a moment for backend to process, then refetch status
              setTimeout(() => {
                refetchStatus().then((result) => {
                  if (result.data?.connected) {
                    resolve(result.data)
                  } else {
                    reject(new Error('Failed to connect calendar'))
                  }
                })
              }, 1000)
            }
          } catch (err) {
            clearInterval(checkPopup)
            reject(err)
          }
        }, 1000)
      })
    },
    onSuccess: () => {
      setError(null)
      qc.invalidateQueries({ queryKey: ['calendar', 'status', userId] })
      qc.invalidateQueries({ queryKey: ['calendar', 'events', userId] })
    },
    onError: (err: any) => {
      const message = err?.message || 'Failed to connect calendar'
      setError(message)
    },
  })

  // Create a single event
  const createEventMutation = useMutation({
    mutationFn: (event: calendarService.CalendarEventRequest) =>
      calendarService.createCalendarEvent(userId, event, true),
    onSuccess: () => {
      setError(null)
      qc.invalidateQueries({ queryKey: ['calendar', 'events', userId] })
    },
    onError: (err: any) => {
      const message = err?.message || 'Failed to create event'
      setError(message)
    },
  })

  // Insert AI-generated schedule
  const insertAIScheduleMutation = useMutation({
    mutationFn: (request: calendarService.AIScheduleInsertRequest) =>
      calendarService.insertAISchedule(userId, request),
    onSuccess: () => {
      setError(null)
      qc.invalidateQueries({ queryKey: ['calendar', 'events', userId] })
    },
    onError: (err: any) => {
      const message = err?.message || 'Failed to insert AI schedule'
      setError(message)
    },
  })

  // Disconnect calendar
  const disconnectMutation = useMutation({
    mutationFn: () => calendarService.disconnectCalendar(userId),
    onSuccess: () => {
      setError(null)
      qc.invalidateQueries({ queryKey: ['calendar'] })
    },
    onError: (err: any) => {
      const message = err?.message || 'Failed to disconnect calendar'
      setError(message)
    },
  })

  // Sync calendar (refetch events and availability)
  const syncCalendar = useCallback(() => {
    setError(null)
    return Promise.all([refetchEvents(), refetchAvailability()])
  }, [refetchEvents, refetchAvailability])

  const isConnected = status?.connected || false
  const isLoading = statusLoading || eventsLoading || availabilityLoading
  const isConnecting = connectMutation.isPending
  const isSyncing = eventsLoading || availabilityLoading

  return {
    // State
    isConnected,
    isLoading,
    isConnecting,
    isSyncing,
    error,
    status,
    events: events?.events || [],
    eventCount: events?.total_events || 0,
    busySlots: events?.busy_slots || [],
    availableSlots: availability?.available_slots || [],
    totalAvailableHours: availability?.total_available_hours || 0,

    // Actions
    connect: connectMutation.mutate,
    createEvent: createEventMutation.mutate,
    insertAISchedule: insertAIScheduleMutation.mutate,
    disconnect: disconnectMutation.mutate,
    syncCalendar,
    refetchStatus,
    refetchEvents,
    refetchAvailability,

    // Loading states for individual mutations
    isCreatingEvent: createEventMutation.isPending,
    isInsertingSchedule: insertAIScheduleMutation.isPending,
    isDisconnecting: disconnectMutation.isPending,
  }
}

/**
 * Hook for managing OAuth callback flow
 * Use in /oauth/calendar/callback page
 */
export function useCalendarOAuthCallback(userId: string) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const processCallback = useCallback(
    async (authCode: string) => {
      setIsProcessing(true)
      setError(null)
      try {
        const result = await calendarService.connectCalendar(authCode, userId)
        return result
      } catch (err: any) {
        const message = err?.message || 'Failed to process OAuth callback'
        setError(message)
        throw err
      } finally {
        setIsProcessing(false)
      }
    },
    [userId]
  )

  return {
    processCallback,
    isProcessing,
    error,
  }
}
