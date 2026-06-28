import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'
import ChartCard from '../components/common/ChartCard'

export default function AnalyticsPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h2 className="text-2xl font-semibold">Analytics</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <ChartCard title="Weekly Productivity">
          <div className="h-24 rounded bg-gradient-to-r from-purple-600 to-cyan-400/30" />
        </ChartCard>

        <Card>
          <h4 className="font-semibold">Completion Rate</h4>
          <div className="mt-4 text-xl font-bold">82%</div>
        </Card>

        <Card>
          <h4 className="font-semibold">Focus Time</h4>
          <div className="mt-4 text-sm text-white/60">6h 40m</div>
        </Card>
      </div>
    </motion.div>
  )
}
