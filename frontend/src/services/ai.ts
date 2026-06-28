import api from './api'

import type { PlannerResponsePayload, Task as AITask } from '../types/ai'

export async function generatePlan(text: string, daysAhead = 7): Promise<PlannerResponsePayload> {
  const resp = await api.post('/ai/plan', { text, days_ahead: daysAhead })
  return resp.data as PlannerResponsePayload
}

export async function parseTasks(text: string): Promise<AITask[]> {
  // Backend does not expose a parse-only route; reuse /ai/plan and extract tasks
  const resp = await api.post('/ai/plan', { text, days_ahead: 0 })
  return (resp.data?.parsed_tasks ?? []) as AITask[]
}

export async function generateRisk(text: string, daysAhead = 7) {
  const resp = await api.post('/ai/plan', { text, days_ahead: daysAhead })
  return resp.data?.risk_report
}

export async function generateCoachAdvice(text: string, daysAhead = 7) {
  const resp = await api.post('/ai/plan', { text, days_ahead: daysAhead })
  return resp.data?.coach_advice
}
