import React from 'react'
import { motion } from 'framer-motion'
import Card from '../components/ui/Card'
import EmptyState from '../components/common/EmptyState'

const tasks = [
  { id: '1', title: 'Write unit tests', priority: 'High', status: 'todo' },
  { id: '2', title: 'Prepare slides', priority: 'Medium', status: 'in-progress' },
  { id: '3', title: 'Draft follow-up email', priority: 'Low', status: 'done' },
]

export default function TasksPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Tasks</h2>
        <button className="px-3 py-2 bg-gradient-to-r from-purple-600 to-cyan-400 rounded">New Task</button>
      </div>

      <Card>
        <div className="mb-4 flex flex-col md:flex-row gap-3">
          <input placeholder="Search tasks" className="flex-1 bg-white/4 rounded px-3 py-2" />
          <select className="bg-white/4 rounded px-3 py-2"><option>All</option><option>Todo</option><option>In Progress</option></select>
        </div>

        <div className="space-y-3">
          {tasks.map((t) => (
            <div key={t.id} className="p-3 bg-white/4 rounded flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{t.title}</div>
                <div className="text-xs text-white/60">{t.status}</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-2 py-1 rounded-full bg-white/6 text-xs">{t.priority}</div>
                <button className="px-2 py-1 bg-white/6 rounded">Edit</button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <EmptyState title="Task detail drawer ready" description="A modal can open here for editing, deleting, or creating tasks." />
    </motion.div>
  )
}
