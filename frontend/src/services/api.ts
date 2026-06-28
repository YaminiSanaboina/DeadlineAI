import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// Simple request/response logging for debugging
api.interceptors.request.use((cfg) => {
  // eslint-disable-next-line no-console
  console.debug('[API] Request', cfg.method, cfg.url)
  return cfg
})

api.interceptors.response.use(
  (res) => {
    // eslint-disable-next-line no-console
    console.debug('[API] Response', res.status, res.config.url)
    return res
  },
  (err) => {
    // eslint-disable-next-line no-console
    console.error('[API] Error', err?.response?.status, err?.config?.url)
    return Promise.reject(err)
  }
)

export default api
// API client placeholder
// NOTE: No real API calls are implemented. This module exports mock data helpers for the UI.

export const mock = {
  getTasks: async () => [
    { id: 't1', title: 'Finish slides', due: 'Mon', priority: 'High' },
    { id: 't2', title: 'Interview prep', due: 'Sat', priority: 'Medium' },
  ],
}
