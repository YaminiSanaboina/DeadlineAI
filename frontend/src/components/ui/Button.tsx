import React from 'react'

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
}

export default function Button({ variant = 'primary', children, ...rest }: ButtonProps) {
  const base = 'px-4 py-2 rounded-md font-medium'
  const cls = variant === 'primary'
    ? `${base} bg-gradient-to-r from-purple-600 to-cyan-400 text-white shadow`
    : variant === 'secondary'
    ? `${base} bg-white/4 text-white`
    : `${base} bg-transparent text-white/80`

  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  )
}
