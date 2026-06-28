import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'

export default function CalendarPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h2 className="text-2xl font-semibold">Calendar</h2>
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white/60">Google Calendar</div>
            <div className="font-medium">Connected</div>
          </div>
          <button className="px-3 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">Sync Now</button>
        </div>
      </Card>
    </motion.div>
  )
}
