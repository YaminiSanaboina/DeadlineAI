import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarRange, Sparkles, RefreshCcw } from 'lucide-react'
import Card from '../components/ui/Card'
import Timeline from '../components/planner/Timeline'
import Toast from '../components/common/Toast'

const recommendations = [
  { id: 1, text: 'Move deep work to the 09:00 slot for better focus.' },
  { id: 2, text: 'Split slide review into two 30-minute bursts.' },
  { id: 3, text: 'Protect 2 hours for the presentation before 16:00.' },
]

const calendarBlocks = [
  { time: '09:00', title: 'Deep work', tone: 'bg-cyan-400/15 text-cyan-200' },
  { time: '11:00', title: 'Design review', tone: 'bg-purple-500/15 text-purple-200' },
  { time: '15:00', title: 'Recovery break', tone: 'bg-emerald-500/15 text-emerald-200' },
]

export default function PlannerPage() {
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const handleReschedule = async () => {
    setToastMessage('🔄 Analyzing your calendar and workload...')
    setShowToast(true)
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setToastMessage('✓ Plan rescheduled! Deep work moved to 09:00 AM (best focus window)')
    
    setTimeout(() => {
      setShowToast(false)
    }, 3000)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-purple-950/70 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-400/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-purple-300">
            <Sparkles size={14} /> AI optimized planner
          </div>
          <h2 className="text-2xl font-semibold text-white">Hourly workflow</h2>
          <p className="mt-2 text-sm text-slate-400">A resilient schedule built around focus, meetings, and recovery blocks.</p>
        </div>
        <button onClick={handleReschedule} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 px-4 py-2 text-sm font-medium text-white">
          <RefreshCcw size={14} /> Reschedule
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <Timeline slots={[{ id: '1', title: 'Focus Session', time: '09:00 - 09:25' }, { id: '2', title: 'Review Slides', time: '13:00 - 13:40' }, { id: '3', title: 'Wrap-up', time: '16:00 - 16:30' }]} />
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2 text-white">
              <CalendarRange size={18} className="text-cyan-300" />
              <h3 className="font-semibold">Calendar visualization</h3>
            </div>
            <div className="grid gap-2">
              {calendarBlocks.map((block) => (
                <div key={block.time} className={`flex items-center justify-between rounded-2xl border border-white/10 px-3 py-2 ${block.tone}`}>
                  <span className="text-sm font-medium">{block.title}</span>
                  <span className="text-xs uppercase tracking-[0.2em]">{block.time}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold text-white">AI recommendations</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              {recommendations.map((r) => <li key={r.id} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">{r.text}</li>)}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="font-semibold text-white">Rescheduling snapshot</h3>
            <p className="mt-2 text-sm text-slate-400">The planner has preserved your two highest-value blocks while nudging lower-impact tasks into recovery windows.</p>
          </Card>
        </div>
      </div>
      
      {showToast && (
        <Toast
          message={toastMessage}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </motion.div>
  )
}
