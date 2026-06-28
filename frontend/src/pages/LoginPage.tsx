import React from 'react'
import { motion } from 'framer-motion'
import { FaGoogle } from 'react-icons/fa'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#07070d] via-[#0b1220] to-[#061124] px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/6 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl md:flex-row md:p-8"
      >
        <div className="flex flex-1 items-center justify-center p-4 md:p-8">
          <div className="flex h-64 w-full max-w-sm items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-600 to-cyan-400 p-6 shadow-xl">
            <div className="text-center text-white">
              <div className="text-5xl font-semibold">DeadlineAI</div>
              <p className="mt-3 text-sm text-white/80">Autonomous planning for the work that matters most.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-center p-4 md:p-8">
          <h1 className="text-3xl font-semibold text-white">Welcome to DeadlineAI</h1>
          <p className="mt-2 text-sm text-white/70">Finish work before the deadline — not just reminders.</p>

          <div className="mt-8 space-y-4">
            <button className="flex w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-400 py-3 font-medium text-white shadow">
              <FaGoogle /> Continue with Google
            </button>
            <button className="w-full rounded-lg border border-white/10 bg-white/4 py-3 text-white">Sign in with Email</button>
          </div>

          <p className="mt-6 text-xs text-white/60">By continuing, you agree to our Terms and Privacy Policy.</p>
        </div>
      </motion.div>
    </div>
  )
}

