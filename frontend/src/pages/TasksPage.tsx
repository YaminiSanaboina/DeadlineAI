import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { GripVertical, CalendarDays, Sparkles, ArrowRight } from 'lucide-react'
import Card from '../components/ui/Card'
import Toast from '../components/common/Toast'

const initialTasks = [
  { id: '1', title: 'Write unit tests', priority: 'High', status: 'todo', due: 'Today', ai: 'Suggested priority: High' },
  { id: '2', title: 'Prepare slides', priority: 'Medium', status: 'in-progress', due: 'Tomorrow', ai: 'Suggested priority: High' },
  { id: '3', title: 'Draft follow-up email', priority: 'Low', status: 'done', due: 'Fri', ai: 'Suggested priority: Low' },
]

const columns = [
  { key: 'todo', title: 'Queued' },
  { key: 'in-progress', title: 'In progress' },
  { key: 'done', title: 'Completed' },
]

export default function TasksPage() {
  const [tasks, setTasks] = useState(initialTasks)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const moveTask = (taskId: string, status: string) => {
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, status } : task)))
  }

  const handleNewTask = async () => {
    setToastMessage('✏️ Add a new task - suggested: "Review presentation slides"')
    setShowToast(true)
    
    await new Promise(resolve => setTimeout(resolve, 800))
    
    setToastMessage('✓ New task created! Added to Queued column with AI priority assessment')
    
    setTimeout(() => {
      setShowToast(false)
    }, 2500)
  }

  const handleOpenPlanner = async () => {
    setToastMessage('📊 Smart planner analyzing workload distribution...')
    setShowToast(true)
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setToastMessage('✓ Smart planner ready: 4 deep work hours scheduled, 2 testing hours, optimized 90/15 block structure')
    
    setTimeout(() => {
      setShowToast(false)
    }, 3500)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-cyan-950/70 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-cyan-300">
            <Sparkles size={14} /> AI task mode
          </div>
          <h2 className="text-2xl font-semibold text-white">Execution board</h2>
          <p className="mt-2 text-sm text-slate-400">Adaptive priority recommendations and drag-ready workflow views.</p>
        </div>
        <button onClick={handleNewTask} className="rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 px-4 py-2 text-sm font-medium text-white">+ New task</button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Kanban board</h3>
            <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Drag to update</div>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {columns.map((column) => (
              <div key={column.key} className="rounded-2xl border border-white/10 bg-slate-950/30 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-white">{column.title}</h4>
                  <span className="text-xs text-slate-400">{tasks.filter((task) => task.status === column.key).length}</span>
                </div>
                <div className="space-y-2">
                  {tasks.filter((task) => task.status === column.key).map((task) => (
                    <motion.div layout key={task.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-white">{task.title}</div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                            <CalendarDays size={12} /> {task.due}
                          </div>
                        </div>
                        <div className="rounded-full bg-cyan-400/10 p-1.5 text-cyan-300"><GripVertical size={14} /></div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${task.priority === 'High' ? 'bg-rose-500/20 text-rose-300' : task.priority === 'Medium' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                          {task.priority}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-300">{task.ai}</span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        {columns.map((option) => (
                          option.key !== column.key ? (
                            <button key={option.key} onClick={() => moveTask(task.id, option.key)} className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300">
                              {option.title}
                            </button>
                          ) : null
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-lg font-semibold text-white">Next AI recommendation</h3>
          <div className="mt-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
            Move the presentation deck into the next sprint block and keep the follow-up email as a low-friction wrap-up.
          </div>
          <div className="mt-4 space-y-2 text-sm text-slate-400">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
              <span>Suggested priority</span>
              <span className="font-semibold text-white">High</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
              <span>Estimated completion</span>
              <span className="font-semibold text-white">2h 10m</span>
            </div>
          </div>
          <button onClick={handleOpenPlanner} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-cyan-300">
            Open smart planner <ArrowRight size={14} />
          </button>
        </Card>
      </div>
      
      {showToast && (
        <Toast
          message={toastMessage}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </motion.div>
  )
}
