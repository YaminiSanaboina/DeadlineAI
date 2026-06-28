import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'
import TaskCard from '../components/task/TaskCard'
import Timeline from '../components/planner/Timeline'
import CoachChat from '../components/coach/CoachChat'
import EmptyState from '../components/common/EmptyState'
import LoadingSkeleton from '../components/common/LoadingSkeleton'
import Toast from '../components/common/Toast'
import { useState } from 'react'
import { useAIPlanner } from '../hooks/useAIPlanner'
import { useTasks } from '../hooks/useTasks'

const mockTasks = [
  { id: 't1', title: 'Finish project slides', due: 'Mon', priority: 'High' },
  { id: 't2', title: 'Practice interview', due: 'Sat', priority: 'Medium' },
  { id: 't3', title: 'Review roadmap', due: 'Today', priority: 'Low' },
]

export default function DashboardPage() {
  const [text, setText] = useState('Prepare demo by Friday')
  const planner = useAIPlanner()
  const tasksQuery = useTasks()

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Good afternoon, Alex</h2>
          <p className="text-sm text-white/60">You have <span className="text-cyan-400">3 tasks</span> due this week</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-sm text-white/60">Productivity</div>
            <div className="text-xl font-bold">76%</div>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-cyan-400" />
          <div>
            <input value={text} onChange={(e) => setText(e.target.value)} className="rounded px-3 py-2 bg-white/5 text-white mr-2" />
            <button onClick={() => planner.mutate({ text, daysAhead: 7 })} className="px-3 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">Generate Plan</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Today's Tasks</h3>
              {planner.isLoading && <div className="text-sm text-white/60">Generating plan…</div>}
            </div>

            <div className="mt-4">
              {planner.isLoading && <LoadingSkeleton />}
              {planner.isError && (
                <div className="space-y-2">
                  <div className="text-sm text-red-400">Failed to generate plan.</div>
                  <div className="flex gap-2"><button onClick={() => planner.reset()} className="px-3 py-2 bg-white/4 rounded">Reset</button><button onClick={() => planner.mutate({ text, daysAhead: 7 })} className="px-3 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">Retry</button></div>
                </div>
              )}

              {!planner.isLoading && !planner.isError && (
                <div className="mt-2 space-y-3">
                  {tasksQuery.data && tasksQuery.data.length > 0 ? (
                    tasksQuery.data.map((t: any) => {
                      const due = t.due_days ? `in ${t.due_days}d` : undefined
                      const priority = t.priority ? String(t.priority).charAt(0).toUpperCase() + String(t.priority).slice(1) : 'Medium'
                      const status = t.status ?? 'todo'
                      return <TaskCard key={t.id} task={{ id: t.id, title: t.title, due, priority, status }} />
                    })
                  ) : (
                    <div className="text-sm text-white/60">No tasks yet — generate a plan to populate this view.</div>
                  )}
                </div>
              )}
            </div>
          </Card>

          <Timeline slots={[{ id: 's1', title: 'Deep Work', time: '10:00 - 11:00' }, { id: 's2', title: 'Break', time: '11:00 - 11:15' }]} />
        </div>

        <div className="space-y-4">
          <Card>
            <h4 className="font-semibold">AI Insights</h4>
            <p className="text-sm text-white/60 mt-2">{planner.isSuccess ? planner.data?.notes?.join(' — ') ?? 'Insights available.' : 'Generate a plan to see AI insights.'}</p>
          </Card>

          <Card>
            <h4 className="font-semibold">Focus Timer</h4>
            <div className="mt-2 text-4xl font-semibold">25:00</div>
            <div className="mt-4 flex gap-2"><button className="px-3 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">Start</button><button className="px-3 py-2 bg-white/4 rounded">Stop</button></div>
          </Card>

          <CoachChat />
          {planner.isSuccess && <Toast message={"Plan generated"} />}
        </div>
      </div>

      <Card>
        <h4 className="font-semibold">Recent Activity</h4>
        <div className="mt-4 text-sm text-white/60">No recent activity</div>
      </Card>

      <EmptyState title="Quick Add Ready" description="Drop in a task like 'Prepare demo by Friday' and let DeadlineAI understand it." />
    </motion.div>
  )
}
