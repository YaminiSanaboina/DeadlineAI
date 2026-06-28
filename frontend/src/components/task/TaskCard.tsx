import React from 'react'
import { motion } from 'framer-motion'
import Card from '../ui/Card'

export default function TaskCard({ task }: { task: { title: string; due?: string; priority?: string; status?: string } }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold">{task.title}</div>
          <div className="text-xs text-white/60">{task.due ? `Due ${task.due}` : 'No due date'}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-white/6 px-2 py-1 text-xs">{task.priority}</div>
          <div className="rounded-full bg-cyan-500/20 px-2 py-1 text-xs text-cyan-300">{task.status}</div>
          <button className="rounded bg-white/6 px-2 py-1 text-xs">Start</button>
        </div>
      </Card>
    </motion.div>
  )
}
