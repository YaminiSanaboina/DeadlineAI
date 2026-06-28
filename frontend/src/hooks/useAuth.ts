import { useState } from 'react'

export default function useAuth() {
  const [user] = useState({ id: 'u1', name: 'Alex' })
  const login = async () => { /* mock login */ }
  const logout = async () => { /* mock logout */ }
  return { user, login, logout }
}
