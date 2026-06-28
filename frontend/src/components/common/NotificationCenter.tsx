import React from 'react'
import Card from '../ui/Card'
import { mockNotifications } from '../../data/mockData'

export default function NotificationCenter() {
  return (
    <Card className="mt-4">
      <h4 className="font-semibold">Notifications</h4>
      <div className="mt-3 space-y-3">
        {mockNotifications.map((note) => (
          <div key={note.id} className="rounded-lg border border-white/6 bg-white/4 p-3">
            <div className="text-sm font-medium">{note.title}</div>
            <div className="text-xs text-white/60">{note.message}</div>
            <div className="mt-1 text-[11px] text-cyan-400">{note.time}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}
