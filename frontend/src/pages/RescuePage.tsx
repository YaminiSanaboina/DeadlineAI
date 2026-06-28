import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'

export default function RescuePage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h2 className="text-2xl font-semibold">Deadline Rescue</h2>
      <Card>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="text-sm text-white/60">Risk Gauge</div>
            <div className="text-2xl font-bold text-amber-400">High</div>
          </div>
          <div>
            <div className="text-sm text-white/60">Countdown</div>
            <div className="text-2xl font-bold">02:15:23</div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">Start Focus Session</button>
          <button className="px-4 py-2 bg-white/4 rounded">Trim Scope</button>
        </div>
      </Card>
    </motion.div>
  )
}
