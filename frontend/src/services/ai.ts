import api from './api'

import type { PlannerResponsePayload, Task as AITask } from '../types/ai'

const createDemoPlan = (text: string, daysAhead = 7): PlannerResponsePayload => {
  const title = text.trim() || 'Finish my hackathon by tomorrow'
  
  const demoParsedTasks: AITask[] = [
    {
      id: 'task-1',
      title: 'Complete core features',
      description: `Part of: ${title}`,
      source_text: title,
      priority_score: 9,
      priority: 'high',
      estimated_hours: 4,
      due_days: 1,
      category: 'work',
      tags: ['demo', 'priority'],
    },
    {
      id: 'task-2',
      title: 'Test and bug fixes',
      description: `Part of: ${title}`,
      source_text: title,
      priority_score: 7,
      priority: 'high',
      estimated_hours: 2.5,
      due_days: 1,
      category: 'testing',
      tags: ['demo'],
    },
    {
      id: 'task-3',
      title: 'Final polish and deployment',
      description: `Part of: ${title}`,
      source_text: title,
      priority_score: 5,
      priority: 'medium',
      estimated_hours: 1.5,
      due_days: 1,
      category: 'deployment',
      tags: ['demo'],
    },
  ]

  return {
    parsed_tasks: demoParsedTasks,
    schedule: {
      planned_days: [
        {
          day: new Date().toISOString().slice(0, 10),
          focus: 'Deep work on core features',
          tasks: ['Complete core features', 'Test and bug fixes'],
          estimated_hours: 6.5,
          rationale: 'Morning deep work window for maximum impact.',
        },
        {
          day: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
          focus: 'Final polish and launch',
          tasks: ['Final polish and deployment'],
          estimated_hours: 1.5,
          rationale: 'Morning rush for final touches before presentation.',
        },
      ],
      total_estimated_hours: 8,
      generated_at: new Date().toISOString(),
    },
    risk_report: {
      overall_risk: 'medium',
      score: 35,
      reasons: ['Tight 24-hour deadline', 'Multiple system components to finalize', 'Testing time is limited'],
      recommended_actions: ['Focus on core features first', 'Test incrementally', 'Have backup plan for non-critical features'],
    },
    coach_advice: {
      summary: `You can finish ${title} - focus on the essentials and test thoroughly.`,
      next_action: 'Start with the 4-hour core feature block right now.',
      guidance: ['Use time-boxing: 90 min work + 15 min break', 'Cut scope if needed - focus on 3 must-haves', 'Save 1 hour for final polish'],
      confidence: 0.85,
    },
  }
}

export async function generatePlan(text: string, daysAhead = 7): Promise<PlannerResponsePayload> {
  try {
    const resp = await api.post('/ai/plan', { text, days_ahead: daysAhead })
    if (!resp?.data || typeof resp.data !== 'object') {
      throw new Error('Invalid AI plan payload')
    }
    return resp.data as PlannerResponsePayload
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[AI] Backend unavailable, using local fallback planner', error)
    return createDemoPlan(text, daysAhead)
  }
}

export async function parseTasks(text: string): Promise<AITask[]> {
  try {
    const resp = await api.post('/ai/plan', { text, days_ahead: 0 })
    return (resp.data?.parsed_tasks ?? []) as AITask[]
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[AI] parseTasks backend unavailable, using local fallback parser', error)
    return createDemoPlan(text, 0).parsed_tasks
  }
}

export async function generateRisk(text: string, daysAhead = 7) {
  try {
    const resp = await api.post('/ai/plan', { text, days_ahead: daysAhead })
    return resp.data?.risk_report
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[AI] risk backend unavailable, using local fallback', error)
    return createDemoPlan(text, daysAhead).risk_report
  }
}

export async function generateCoachAdvice(text: string, daysAhead = 7) {
  try {
    const resp = await api.post('/ai/plan', { text, days_ahead: daysAhead })
    return resp.data?.coach_advice
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[AI] coach backend unavailable, using local fallback', error)
    return createDemoPlan(text, daysAhead).coach_advice
  }
}
