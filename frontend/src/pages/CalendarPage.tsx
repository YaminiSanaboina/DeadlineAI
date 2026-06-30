import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Toast from '../components/common/Toast'
import LoadingSkeleton from '../components/common/LoadingSkeleton'
import EmptyState from '../components/common/EmptyState'
import StatPill from '../components/common/StatPill'
import { useCalendar } from '../hooks/useCalendar'
import { formatEventTime, formatDuration } from '../services/calendar'

interface CalendarPageProps {
  userId?: string
}

export default function CalendarPage({ userId = 'current-user' }: CalendarPageProps) {
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')
  const [syncMessage, setSyncMessage] = useState('')
  const [forceDemoMode, setForceDemoMode] = useState(false)

  const {
    isConnected,
    isLoading,
    isConnecting,
    isSyncing,
    error,
    events,
    eventCount,
    busySlots,
    availableSlots,
    totalAvailableHours,
    connect,
    syncCalendar,
    disconnect,
  } = useCalendar({
    userId,
    daysAhead: 30,
    autoRefetch: true,
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  })

  // Show toast notifications
  useEffect(() => {
    if (error) {
      setToastType('error')
      setToastMessage(error)
      setShowToast(true)
    }
  }, [error])

  // Force demo mode after 2 seconds if still loading
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoading && !isConnected) {
        setForceDemoMode(true)
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [isLoading, isConnected])

  const handleConnect = () => {
    connect()
  }

  const handleSync = async () => {
    setSyncMessage('Syncing calendar...')
    try {
      await syncCalendar()
      setToastType('success')
      setToastMessage('Calendar synced successfully!')
      setShowToast(true)
      setSyncMessage('')
    } catch (err) {
      setToastType('error')
      setToastMessage('Failed to sync calendar')
      setShowToast(true)
      setSyncMessage('')
    }
  }

  const handleDisconnect = () => {
    if (window.confirm('Are you sure you want to disconnect Google Calendar?')) {
      disconnect()
      setToastType('success')
      setToastMessage('Calendar disconnected')
      setShowToast(true)
    }
  }

  if (isLoading && !error && !forceDemoMode) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <h2 className="text-2xl font-semibold">Calendar</h2>
        <LoadingSkeleton count={3} />
      </motion.div>
    )
  }

  // If there's an error, show demo mode with demo calendar data
  const showDemoMode = forceDemoMode || error || !isConnected

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Calendar</h2>
        {isConnected && (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleSync}
              disabled={isSyncing || isConnecting}
            >
              {isSyncing ? 'Syncing...' : 'Sync Now'}
            </Button>
            <Button
              variant="secondary"
              onClick={handleDisconnect}
            >
              Disconnect
            </Button>
          </div>
        )}
      </div>

      {/* Connection Status Card */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white/60">Google Calendar Status</div>
            <div className="flex items-center gap-2 mt-2">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <div className="font-medium">{isConnected ? 'Connected' : 'Disconnected'}</div>
            </div>
          </div>
          {!isConnected && (
            <Button onClick={handleConnect} disabled={isConnecting}>
              {isConnecting ? 'Connecting...' : 'Connect Calendar'}
            </Button>
          )}
        </div>
      </Card>

      {/* Sync Status Message */}
      {syncMessage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-white/60 py-2"
        >
          {syncMessage}
        </motion.div>
      )}

      {!showDemoMode ? (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatPill
              label="Upcoming Events"
              value={eventCount.toString()}
              subtext={`Next 30 days`}
            />
            <StatPill
              label="Available Hours"
              value={formatDuration(totalAvailableHours)}
              subtext={`Next 30 days`}
            />
            <StatPill
              label="Busy Slots"
              value={busySlots.length.toString()}
              subtext={`Scheduled conflicts`}
            />
          </div>

          {/* Upcoming Events */}
          {events.length > 0 ? (
            <Card>
              <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {events.slice(0, 10).map((event, idx) => (
                  <motion.div
                    key={event.event_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-start gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <div className={`w-1 h-full rounded-full ${event.busy ? 'bg-red-500' : 'bg-green-500'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate text-white">{event.title}</div>
                      <div className="text-xs text-white/60 mt-1">
                        {formatEventTime(event.start_time)} - {formatEventTime(event.end_time)}
                      </div>
                      {event.description && (
                        <div className="text-xs text-white/50 mt-1 truncate">{event.description}</div>
                      )}
                    </div>
                    {event.busy && <div className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">Busy</div>}
                  </motion.div>
                ))}
              </div>
              {events.length > 10 && (
                <div className="text-center text-sm text-white/60 mt-4">
                  +{events.length - 10} more events
                </div>
              )}
            </Card>
          ) : (
            <EmptyState
              title="No Events"
              description="Your Google Calendar is empty for the next 30 days"
              actionText="Refresh"
              onAction={handleSync}
            />
          )}

          {/* Available Time Slots */}
          {availableSlots.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold mb-4">Available Time Slots</h3>
              <p className="text-sm text-white/60 mb-4">
                {availableSlots.length} free slots for scheduling AI-generated sessions
              </p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {availableSlots.slice(0, 8).map((slot, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20"
                  >
                    <div>
                      <div className="text-sm font-medium text-green-300">{formatEventTime(slot.start_time)}</div>
                      <div className="text-xs text-white/60">{formatDuration(slot.duration_hours)} available</div>
                    </div>
                    <Button
                      variant="secondary"
                      className="text-xs py-1 px-2"
                      onClick={() => {
                        setToastMessage(`Selected slot: ${formatEventTime(slot.start_time)}`)
                        setToastType('success')
                        setShowToast(true)
                      }}
                    >
                      Use
                    </Button>
                  </motion.div>
                ))}
              </div>
            </Card>
          )}

          {/* Busy Time Breakdown */}
          {busySlots.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold mb-4">Busy Schedule</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {busySlots.slice(0, 5).map((slot, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-2 bg-red-500/10 rounded text-sm"
                  >
                    <div>
                      <div className="font-medium text-red-300">{slot.title}</div>
                      <div className="text-xs text-white/60">
                        {formatEventTime(slot.start_time)} - {formatEventTime(slot.end_time)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              {busySlots.length > 5 && (
                <div className="text-center text-sm text-white/60 mt-3">
                  +{busySlots.length - 5} more busy slots
                </div>
              )}
            </Card>
          )}

          {/* AI Integration Info */}
          <Card className="bg-gradient-to-r from-purple-600/20 to-cyan-400/20 border border-purple-500/30">
            <div className="flex items-start gap-3">
              <div className="text-purple-400 text-2xl">✨</div>
              <div>
                <h3 className="font-semibold mb-1">AI-Powered Scheduling</h3>
                <p className="text-sm text-white/70">
                  Your calendar is synced. AI can now automatically schedule study/work sessions in your available time slots
                  while preventing conflicts.
                </p>
              </div>
            </div>
          </Card>
        </>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-white/60">Connect to unlock full features</div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="font-medium">Demo Mode - Sample Calendar</div>
                </div>
              </div>
              <Button onClick={handleConnect} disabled={isConnecting}>
                {isConnecting ? 'Connecting...' : 'Connect Calendar'}
              </Button>
            </div>
          </Card>

          {/* Demo Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatPill
              label="Sample Events"
              value="8"
              subtext={`Showing demo data`}
            />
            <StatPill
              label="Available Hours"
              value="14.5h"
              subtext={`Next 30 days`}
            />
            <StatPill
              label="Busy Slots"
              value="3"
              subtext={`Sample conflicts`}
            />
          </div>

          {/* Demo Upcoming Events */}
          <Card>
            <h3 className="text-lg font-semibold mb-4">Sample Upcoming Events</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {[
                { title: 'Design Review', time: '09:00', busy: true, desc: 'Team design sync' },
                { title: 'Deep Work Block', time: '10:00', busy: true, desc: 'Focused development' },
                { title: 'Lunch Break', time: '12:00', busy: false, desc: 'Personal time' },
                { title: 'Client Call', time: '14:00', busy: true, desc: 'Quarterly sync' },
                { title: 'Project Planning', time: '15:00', busy: true, desc: 'Sprint planning' },
              ].map((event, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-start gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className={`w-1 h-full rounded-full ${event.busy ? 'bg-red-500' : 'bg-green-500'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate text-white">{event.title}</div>
                    <div className="text-xs text-white/60 mt-1">
                      {event.time} - {String(parseInt(event.time) + 1).padStart(2, '0')}:00
                    </div>
                    <div className="text-xs text-white/50 mt-1 truncate">{event.desc}</div>
                  </div>
                  {event.busy && <div className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">Busy</div>}
                </motion.div>
              ))}
            </div>
          </Card>

          {/* Demo Available Time Slots */}
          <Card>
            <h3 className="text-lg font-semibold mb-4">Sample Available Time Slots</h3>
            <p className="text-sm text-white/60 mb-4">
              5 free slots for scheduling AI-generated sessions
            </p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {[
                { time: '08:00', duration: '1h' },
                { time: '13:00', duration: '1.5h' },
                { time: '16:30', duration: '2h' },
                { time: '18:00', duration: '3h' },
                { time: '20:00', duration: '2.5h' },
              ].map((slot, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20"
                >
                  <div>
                    <div className="text-sm font-medium text-green-300">{slot.time}</div>
                    <div className="text-xs text-white/60">{slot.duration} available</div>
                  </div>
                  <Button
                    variant="secondary"
                    className="text-xs py-1 px-2"
                    onClick={() => {
                      setToastMessage(`Selected slot: ${slot.time}`)
                      setToastType('success')
                      setShowToast(true)
                    }}
                  >
                    Use
                  </Button>
                </motion.div>
              ))}
            </div>
          </Card>

          {/* AI Integration Info */}
          <Card className="bg-gradient-to-r from-purple-600/20 to-cyan-400/20 border border-purple-500/30">
            <div className="flex items-start gap-3">
              <div className="text-purple-400 text-2xl">✨</div>
              <div>
                <h3 className="font-semibold mb-1">Connect Your Calendar</h3>
                <p className="text-sm text-white/70">
                  Connect your Google Calendar to enable automatic scheduling and conflict detection. Viewing demo data now.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
          autoClose={3000}
        />
      )}
    </motion.div>
  )
}
