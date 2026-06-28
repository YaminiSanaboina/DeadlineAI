export type AITask = {
  id: string
  title: string
  description?: string
  source_text?: string
  estimated_hours?: number
  priority_score?: number
  priority?: 'low' | 'medium' | 'high' | 'critical'
  due_days?: number
  category?: string
  tags?: string[]
}

export type DailyPlan = {
  day: string
  focus: string
  tasks: string[]
  estimated_hours: number
  rationale?: string
}

export type Schedule = {
  planned_days: DailyPlan[]
  total_estimated_hours: number
  generated_at: string
}

export type RiskReport = {
  overall_risk: 'low' | 'medium' | 'high' | 'critical'
  score: number
  reasons: string[]
  recommended_actions: string[]
}

export type CoachAdvice = {
  summary: string
  next_action: string
  guidance: string[]
  confidence: number
}

export type PlannerResponsePayload = {
  parsed_tasks: AITask[]
  schedule: Schedule
  risk_report: RiskReport
  coach_advice: CoachAdvice
  notes?: string[]
}
