import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'
import Timeline from '../components/planner/Timeline'

export default function PlannerPage() {
  const recommendations = [
    { id: 1, text: 'Move deep work to morning' },
    { id: 2, text: 'Split task into 2 sessions' },
    { id: 3, text: 'Protect 2 hours for the presentation' },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">AI Planner</h2>
        <button className="px-3 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">Auto Plan</button>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Timeline slots={[{ id: '1', title: 'Focus Session', time: '9:00 - 9:25' }, { id: '2', title: 'Review Slides', time: '13:00 - 13:40' }]} />
        </div>
        <div className="space-y-4">
          <Card>
            <h4 className="font-semibold">AI Recommendations</h4>
            <ul className="mt-2 space-y-2 text-sm text-white/70">
              {recommendations.map((r) => <li key={r.id}>{r.text}</li>)}
            </ul>
          </Card>
          <Card>
            <h4 className="font-semibold">Drag & Drop Placeholders</h4>
            <p className="mt-2 text-sm text-white/60">Drop tasks into the timeline to update your schedule.</p>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
