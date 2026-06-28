import React from 'react'
import { motion } from 'framer-motion'
import Card from '../ui/Card'
import { mockCoachMessages } from '../../data/mockData'

export default function CoachChat() {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">AI Coach</h4>
        <div className="rounded-full bg-cyan-500/20 px-2 py-1 text-[11px] text-cyan-300">Online</div>
      </div>
      <div className="mt-3 space-y-2">
        {mockCoachMessages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-lg p-3 text-sm ${m.from === 'ai' ? 'bg-gradient-to-r from-purple-600/20 to-cyan-400/20' : 'bg-white/4'}`}
          >
            {m.text}
          </motion.div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="rounded-full border border-white/8 px-3 py-1 text-xs text-white/70">Suggest plan</button>
        <button className="rounded-full border border-white/8 px-3 py-1 text-xs text-white/70">Start timer</button>
      </div>
    </Card>
  )
}
