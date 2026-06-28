import React from 'react'

export default function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-12 rounded bg-white/4 animate-pulse" />
      ))}
    </div>
  )
}
