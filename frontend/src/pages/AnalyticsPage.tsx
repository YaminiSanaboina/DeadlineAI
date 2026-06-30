import React from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Sparkles, TrendingUp, TimerReset } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts'
import Card from '../components/ui/Card'

const trendData = [
  { name: 'Jan', focus: 4.2, completion: 72 },
  { name: 'Feb', focus: 5.2, completion: 79 },
  { name: 'Mar', focus: 5.8, completion: 84 },
  { name: 'Apr', focus: 6.4, completion: 88 },
  { name: 'May', focus: 7.1, completion: 91 },
]

const distribution = [
  { name: 'Deep work', value: 42 },
  { name: 'Meetings', value: 18 },
  { name: 'Admin', value: 15 },
  { name: 'Recovery', value: 25 },
]

export default function AnalyticsPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-cyan-950/70 p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-cyan-300">
              <Sparkles size={14} /> AI analytics
            </div>
            <h2 className="text-2xl font-semibold text-white">Performance intelligence</h2>
            <p className="mt-2 text-sm text-slate-400">Recharts-based insights for productivity, focus time, and prediction quality.</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-right">
            <div className="text-sm text-emerald-300">Forecast</div>
            <div className="text-xl font-semibold text-white">+9% next week</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-white">Completion analytics</h4>
            <TrendingUp size={18} className="text-emerald-300" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">82%</div>
          <p className="mt-2 text-sm text-slate-400">Above your 75% weekly benchmark.</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-white">Focus time</h4>
            <TimerReset size={18} className="text-cyan-300" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">6h 40m</div>
          <p className="mt-2 text-sm text-slate-400">A strong baseline for tomorrow’s deep work block.</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-white">AI predictions</h4>
            <BarChart3 size={18} className="text-purple-300" />
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">94%</div>
          <p className="mt-2 text-sm text-slate-400">Confidence in the next milestone landing on time.</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5">
          <h3 className="font-semibold text-white">Productivity trend</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="focus" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="completion" stroke="#a855f7" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-white">Focus mix</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#22d3ee" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </motion.div>
  )
}
