import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, MessageCircleMore, Lightbulb } from 'lucide-react'
import Card from '../components/ui/Card'
import CoachChat from '../components/coach/CoachChat'
import Toast from '../components/common/Toast'

const prompts = ['Summarize the next 3 priorities.', 'What should I do first?', 'Help me recover momentum.']

export default function CoachPage() {
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')

  const handlePromptClick = (prompt: string) => {
    setToastMessage(`Sending prompt: "${prompt}" to AI coach...`)
    setToastType('success')
    setShowToast(true)
    
    // In a real app, this would send to the backend
    // For now, we simulate the AI response
    setTimeout(() => {
      setToastMessage(`Coach is thinking about: "${prompt}"`)
      setShowToast(true)
    }, 1500)
  }
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-purple-950/70 p-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-400/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-purple-300">
          <Sparkles size={14} /> Conversational AI
        </div>
        <h2 className="text-2xl font-semibold text-white">Your AI coach</h2>
        <p className="mt-2 text-sm text-slate-400">Use quick prompts to get guidance, recover momentum, or surface the next best action.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-white">
            <MessageCircleMore size={18} className="text-cyan-300" />
            <h3 className="font-semibold">Suggested prompts</h3>
          </div>
          <div className="mt-4 space-y-2">
            {prompts.map((prompt) => (
              <button 
                key={prompt} 
                onClick={() => handlePromptClick(prompt)}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-3 text-left text-sm text-slate-300 transition-colors"
              >
                <span>{prompt}</span>
                <Lightbulb size={14} className="text-cyan-300" />
              </button>
            ))}
          </div>
        </Card>

        <CoachChat />
      </div>
      
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </motion.div>
  )
}
