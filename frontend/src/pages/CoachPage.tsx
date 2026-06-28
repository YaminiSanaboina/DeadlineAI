import React from 'react'
import { motion } from 'framer-motion'
import CoachChat from '../components/coach/CoachChat'

export default function CoachPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h2 className="text-2xl font-semibold mb-4">AI Coach</h2>
      <CoachChat />
    </motion.div>
  )
}
