import React from 'react'

export default function RiskIndicator({ level }: { level: 'Low' | 'Medium' | 'High' }) {
  const cls = level === 'High' ? 'text-amber-400' : level === 'Medium' ? 'text-cyan-400' : 'text-emerald-400'
  return <span className={`font-semibold ${cls}`}>{level}</span>
}
