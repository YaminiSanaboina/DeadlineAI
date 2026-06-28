import React from 'react'

export default function Modal({ open, title, children }: { open: boolean; title: string; children: React.ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl bg-[#0d1325] p-6 border border-white/6">
        <h3 className="text-xl font-semibold">{title}</h3>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}
