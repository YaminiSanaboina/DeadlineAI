import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { FaHome, FaTasks, FaCalendarAlt, FaRocket, FaChartBar, FaComments, FaCog } from 'react-icons/fa'

const nav = [
  { to: '/', label: 'Dashboard', icon: <FaHome /> },
  { to: '/tasks', label: 'Tasks', icon: <FaTasks /> },
  { to: '/planner', label: 'Planner', icon: <FaCalendarAlt /> },
  { to: '/rescue', label: 'Rescue', icon: <FaRocket /> },
  { to: '/analytics', label: 'Analytics', icon: <FaChartBar /> },
  { to: '/coach', label: 'Coach', icon: <FaComments /> },
  { to: '/calendar', label: 'Calendar', icon: <FaCalendarAlt /> },
  { to: '/settings', label: 'Settings', icon: <FaCog /> },
]

export default function MainLayout() {
  const loc = useLocation()
  return (
    <div className="min-h-screen bg-[#070712] text-white">
      <div className="flex flex-col md:flex-row">
        <aside className="w-full border-b border-white/8 bg-white/3 p-4 backdrop-blur-md md:w-72 md:border-b-0 md:border-r md:p-6">
          <Link to="/" className="text-xl font-semibold">DeadlineAI</Link>
          <nav className="mt-6 grid gap-2 sm:grid-cols-2 md:grid-cols-1">
            {nav.map((n) => {
              const active = loc.pathname === n.to
              return (
                <Link key={n.to} to={n.to} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${active ? 'bg-gradient-to-r from-purple-600/25 to-cyan-400/20' : 'hover:bg-white/4'}`}>
                  <span className="text-base">{n.icon}</span>
                  <span>{n.label}</span>
                </Link>
              )
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 md:p-6">
          <header className="mb-6 flex flex-col gap-3 rounded-xl border border-white/8 bg-white/4 p-3 backdrop-blur-md md:flex-row md:items-center md:justify-between">
            <input className="rounded-lg border border-white/8 bg-white/4 px-3 py-2 text-sm outline-none placeholder:text-white/50" placeholder="Quick add or ask AI..." />
            <div className="flex items-center gap-3">
              <button className="rounded-lg bg-white/4 px-3 py-2 text-sm">Sync</button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 text-sm font-semibold">A</div>
            </div>
          </header>

          <Outlet />
        </main>
      </div>
    </div>
  )
}
