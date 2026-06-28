import React from 'react'

export default function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-400 px-4 py-3 text-sm shadow-lg">
      {message}
    </div>
  )
}
