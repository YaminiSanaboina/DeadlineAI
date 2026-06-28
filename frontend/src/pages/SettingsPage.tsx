import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'

export default function SettingsPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h2 className="text-2xl font-semibold">Settings</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <h4 className="font-semibold">Profile</h4>
          <div className="mt-2 text-sm text-white/60">Name: Alex</div>
          <div className="mt-2 text-sm text-white/60">Email: alex@deadlineai.app</div>
        </Card>
        <Card>
          <h4 className="font-semibold">Notifications</h4>
          <div className="mt-2 text-sm text-white/60">Push Notifications: Enabled</div>
          <div className="mt-2 text-sm text-white/60">Work Hours: 8am – 6pm</div>
        </Card>
      </div>
    </motion.div>
  )
}
