import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Flame, Sparkles, TimerReset } from 'lucide-react'
import Card from '../components/ui/Card'
import Toast from '../components/common/Toast'

const recoverySuggestions = [
  'Cut the deck to the three must-have slides and save the rest for follow-up.',
  'Run a 45-minute sprint before the next review to recover 12% of remaining effort.',
  'Delegate the low-impact review tasks to preserve momentum on the deadline-critical work.',
]

export default function RescuePage() {
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const handleEmergencyPlan = async () => {
    setToastMessage('🚨 Analyzing risk factors and generating recovery strategy...')
    setShowToast(true)
    
    await new Promise(resolve => setTimeout(resolve, 1200))
    
    setToastMessage('✓ Emergency plan generated! Follow the 3-step recovery: 1) Cut scope to 3 must-haves 2) Sprint for 4 hours 3) Final polish in 1 hour')
    
    setTimeout(() => {
      setShowToast(false)
    }, 4000)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-950/70 to-rose-950/60 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-amber-300">
              <AlertTriangle size={14} /> Rescue mode
            </div>
            <h2 className="text-2xl font-semibold text-white">Deadline risk meter</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">The AI sees a higher-than-normal risk on the presentation milestone, but recovery is still achievable with a focused intervention.</p>
          </div>
          <div className="rounded-2xl border border-amber-400/20 bg-black/20 px-4 py-3 text-right">
            <div className="text-sm text-slate-300">Countdown</div>
            <div className="text-2xl font-semibold text-white">02:15:23</div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Burn-down</p>
              <h3 className="text-lg font-semibold text-white">At-risk work is trending down</h3>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-3 text-rose-300"><Flame size={20} /></div>
          </div>
          <div className="mt-4 h-40 rounded-2xl border border-white/10 bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-cyan-500/10 p-4">
            <div className="flex h-full items-end gap-3">
              {[38, 54, 48, 64, 44, 32].map((height, index) => (
                <div key={index} className="flex-1 rounded-t-2xl bg-gradient-to-t from-rose-500 to-cyan-400" style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Recovery suggestions</h3>
            <Sparkles size={18} className="text-cyan-300" />
          </div>
          <div className="mt-4 space-y-3">
            {recoverySuggestions.map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">{item}</div>
            ))}
          </div>
          <button onClick={handleEmergencyPlan} className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 px-4 py-2 text-sm font-medium text-white">
            <TimerReset size={14} /> Emergency plan
          </button>
        </Card>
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
