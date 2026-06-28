import React from 'react'
import Card from '../ui/Card'

export default function Timeline({ slots = [] }: { slots?: Array<{ id: string; title: string; time: string }> }) {
  return (
    <Card>
      <h4 className="font-semibold">Today’s Timeline</h4>
      <div className="mt-3 space-y-2">
        {slots.map((s) => (
          <div key={s.id} className="rounded-lg border border-white/6 bg-white/4 p-3 text-sm">
            <div className="font-medium">{s.title}</div>
            <div className="text-xs text-white/60">{s.time}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}
