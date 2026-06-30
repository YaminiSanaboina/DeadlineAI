import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Clock3, ShieldAlert, TrendingUp, BrainCircuit, ArrowRight, Zap } from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts'
import Card from '../components/ui/Card'
import TaskCard from '../components/task/TaskCard'
import Timeline from '../components/planner/Timeline'
import CoachChat from '../components/coach/CoachChat'
import LoadingSkeleton from '../components/common/LoadingSkeleton'
import Toast from '../components/common/Toast'
import { useAIPlanner } from '../hooks/useAIPlanner'
import { useTasks } from '../hooks/useTasks'

const chartData = [
  { name: 'Mon', score: 62 },
  { name: 'Tue', score: 74 },
  { name: 'Wed', score: 69 },
  { name: 'Thu', score: 81 },
  { name: 'Fri', score: 89 },
  { name: 'Sat', score: 78 },
]

export default function DashboardPage() {
  const [text, setText] = useState('Prepare demo by Friday')
  const planner = useAIPlanner()
  const tasksQuery = useTasks()

  const insights = useMemo(() => {
    if (planner.data?.notes?.length) return planner.data.notes
    return [
      'Protect 90 minutes for deep work before noon.',
      'Your risk score has improved after yesterday’s focus blocks.',
      'A 25-minute sprint will likely lift completion by 8%.',
    ]
  }, [planner.data])

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-cyan-950/80 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300">
            <Sparkles size={14} /> AI daily briefing
          </div>
          <h2 className="text-3xl font-semibold text-white">Good afternoon, Alex</h2>
          <p className="mt-2 text-sm text-slate-300">You have <span className="font-semibold text-cyan-300">3 high-impact tasks</span> due this week, with the presentation deadline trending upward.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-center">
            <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-300">Productivity</div>
            <div className="text-xl font-semibold text-white">76%</div>
          </div>
          <div className="rounded-2xl border border-purple-400/20 bg-purple-400/10 px-4 py-3 text-center">
            <div className="text-[11px] uppercase tracking-[0.2em] text-purple-300">Risk score</div>
            <div className="text-xl font-semibold text-white">Low</div>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <input value={text} onChange={(e) => setText(e.target.value)} className="w-44 bg-transparent text-sm text-white outline-none placeholder:text-slate-400" placeholder="Plan a new sprint" />
            <button onClick={() => planner.mutate({ text, daysAhead: 7 })} className="rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 px-3 py-2 text-sm font-medium text-white">Generate</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">AI-generated schedule</h3>
                <p className="text-sm text-slate-400">Optimized around your current workload and calendar availability.</p>
              </div>
              {planner.isLoading && <div className="text-sm text-cyan-300">Generating…</div>}
            </div>

            <div className="mt-4">
              {planner.isLoading && <LoadingSkeleton />}
              {planner.isError && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-4">
                  <div className="text-sm text-red-300">Failed to generate plan.</div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => planner.reset()} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">Reset</button>
                    <button onClick={() => planner.mutate({ text, daysAhead: 7 })} className="rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 px-3 py-2 text-sm font-medium text-white">Retry</button>
                  </div>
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
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-400">No tasks yet — generate a plan to populate this view.</div>
                  )}
                </div>
              )}
            </div>
          </Card>

          <Timeline slots={[{ id: 's1', title: 'Deep Work', time: '10:00 - 11:00' }, { id: 's2', title: 'Break', time: '11:00 - 11:15' }, { id: 's3', title: 'Review', time: '14:00 - 14:30' }]} />
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Live countdown</p>
                <p className="text-3xl font-semibold text-white">01:48:12</p>
              </div>
              <div className="rounded-2xl bg-cyan-400/10 p-3 text-cyan-300"><Clock3 size={20} /></div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-white">Recent AI decisions</h4>
              <BrainCircuit size={18} className="text-cyan-300" />
            </div>
            <div className="mt-3 space-y-2">
              {insights.map((item, index) => (
                <div key={index} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">{item}</div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-semibold text-white">Productivity trend</h4>
              <TrendingUp size={18} className="text-emerald-300" />
            </div>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis hide domain={[50, 95]} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#22d3ee" fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <CoachChat />
          {planner.isSuccess && <Toast message="Plan generated" />}
        </div>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-white">Today’s focus pulse</h4>
            <p className="mt-1 text-sm text-slate-400">Balanced workload and a strong recovery window this afternoon.</p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">
            Review plan <ArrowRight size={14} />
          </button>
        </div>
      </Card>
    </motion.div>
  )
}
