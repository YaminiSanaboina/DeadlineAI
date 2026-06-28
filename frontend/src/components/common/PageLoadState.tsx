import React from 'react'
import Card from '../ui/Card'

export default function PageLoadState() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 rounded bg-white/8 animate-pulse" />
      <Card>
        <div className="space-y-3">
          <div className="h-4 w-3/4 rounded bg-white/8 animate-pulse" />
          <div className="h-4 w-2/3 rounded bg-white/8 animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-white/8 animate-pulse" />
        </div>
      </Card>
    </div>
  )
}
