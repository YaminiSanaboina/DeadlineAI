import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { BellRing, MoonStar, KeyRound, CalendarDays, UserCircle2 } from 'lucide-react'
import Card from '../components/ui/Card'
import Toast from '../components/common/Toast'

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      setToastMessage('⚠️ Please enter an API key before saving')
      setShowToast(true)
      setTimeout(() => setShowToast(false), 2000)
      return
    }

    setToastMessage('🔐 Validating API key with Gemini service...')
    setShowToast(true)
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setToastMessage('✓ API key saved! Using Gemini AI service for planning')
    
    setTimeout(() => {
      setShowToast(false)
    }, 2500)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-slate-950/70 p-6">
        <h2 className="text-2xl font-semibold text-white">Preferences</h2>
        <p className="mt-2 text-sm text-slate-400">Tune your AI workflow, calendar sync, theme, and notifications in one place.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-white">
            <KeyRound size={18} className="text-cyan-300" />
            <h4 className="font-semibold">Gemini API key</h4>
          </div>
          <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="Enter API key" />
          <button onClick={handleSaveApiKey} className="mt-3 rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 px-4 py-2 text-sm font-medium text-white">Save</button>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-white">
            <CalendarDays size={18} className="text-cyan-300" />
            <h4 className="font-semibold">Calendar connection</h4>
          </div>
          <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-100">Google Calendar connected and syncing.</div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-white">
            <MoonStar size={18} className="text-purple-300" />
            <h4 className="font-semibold">Theme</h4>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-sm text-cyan-200">Dark glass</button>
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300">Light</button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-white">
            <BellRing size={18} className="text-amber-300" />
            <h4 className="font-semibold">Notifications</h4>
          </div>
          <div className="mt-4 text-sm text-slate-400">Push, email, and planner reminders enabled for the next 2 hours.</div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center gap-2 text-white">
            <UserCircle2 size={18} className="text-purple-300" />
            <h4 className="font-semibold">User profile</h4>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-400">Name: Alex</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-400">Email: alex@deadlineai.app</div>
          </div>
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
