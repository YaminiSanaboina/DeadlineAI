import React from 'react'

export default function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/8 bg-white/4 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-md ${className}`}>
      {children}
    </div>
  )
}
