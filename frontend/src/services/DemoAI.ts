import type { PlannerResponsePayload, AITask, CoachAdvice, RiskReport } from '../types/ai'

export interface DemoTaskItem {
  id: string
  title: string
  priority: 'High' | 'Medium' | 'Low'
  status: 'todo' | 'in-progress' | 'done'
  due: string
  ai: string
  category: string
  estimated: string
}

export interface DemoBlock {
  id: string
  title: string
  time: string
  priority: 'High' | 'Medium' | 'Low'
  duration: string
  category: string
}

export interface DemoRescuePlan {
  recoveryPercent: number
  estimatedFinish: string
  priorityTasks: string[]
  postpone: string[]
  remove: string[]
  timeline: string[]
  focusStrategy: string[]
  motivation: string
}

export interface DemoCalendarData {
  events: Array<{ title: string; time: string; busy: boolean; desc: string }>
  slots: Array<{ time: string; duration: string }>
  focusHours: string
  conflicts: string[]
}

export interface DemoAnalyticsData {
  completion: number
  focusHours: string
  prediction: number
  riskScore: number
  predictedFinish: string
  trend: Array<{ name: string; focus: number; completion: number }>
  distribution: Array<{ name: string; value: number }>
}

export interface DemoSearchResult {
  section: string
  title: string
  excerpt: string
  href: string
}

export interface DemoState {
  plan: PlannerResponsePayload | null
  tasks: DemoTaskItem[]
  blocks: DemoBlock[]
  rescue: DemoRescuePlan | null
  analytics: DemoAnalyticsData | null
  calendar: DemoCalendarData | null
  coachMessages: Array<{ id: string; from: 'user' | 'ai'; text: string }>
  settings: { apiKey: string; connected: boolean; status: string }
}

export const DEMO_STORAGE_KEY = 'deadlineai-demo-state'

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const makeTask = (id: string, title: string, priority: DemoTaskItem['priority'], status: DemoTaskItem['status'], due: string, ai: string, category: string, estimated: string): DemoTaskItem => ({ id, title, priority, status, due, ai, category, estimated })

export const createInitialDemoState = async (): Promise<DemoState> => {
  const plan = await generatePlan('Prepare demo by Friday')
  const tasks = await generateTasks()
  const blocks = [
    { id: 'b1', title: 'Presentation slides', time: '09:00 - 10:00', priority: 'High' as const, duration: '60m', category: 'delivery' },
    { id: 'b2', title: 'Code review', time: '10:30 - 11:15', priority: 'High' as const, duration: '45m', category: 'engineering' },
    { id: 'b3', title: 'Documentation', time: '13:30 - 14:15', priority: 'Medium' as const, duration: '45m', category: 'ops' },
  ]
  const rescue = await generateRescue()
  const analytics = await generateAnalytics()
  const calendar = await generateCalendar()
  const coachMessages = [
    { id: 'm1', from: 'ai' as const, text: 'You are on track. Start with the presentation deck before lunch.' },
    { id: 'm2', from: 'user' as const, text: 'What should I do first?' },
  ]
  return {
    plan,
    tasks,
    blocks,
    rescue,
    analytics,
    calendar,
    coachMessages,
    settings: { apiKey: '', connected: true, status: 'Demo AI Mode' },
  }
}

export const readDemoState = (): DemoState => {
  if (typeof window === 'undefined') {
    return {
      plan: null,
      tasks: [],
      blocks: [],
      rescue: null,
      analytics: null,
      calendar: null,
      coachMessages: [],
      settings: { apiKey: '', connected: true, status: 'Demo AI Mode' },
    }
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) {
      return {
        plan: null,
        tasks: [],
        blocks: [],
        rescue: null,
        analytics: null,
        calendar: null,
        coachMessages: [],
        settings: { apiKey: '', connected: true, status: 'Demo AI Mode' },
      }
    }
    return JSON.parse(raw) as DemoState
  } catch {
    return {
      plan: null,
      tasks: [],
      blocks: [],
      rescue: null,
      analytics: null,
      calendar: null,
      coachMessages: [],
      settings: { apiKey: '', connected: true, status: 'Demo AI Mode' },
    }
  }
}

export const writeDemoState = (state: DemoState) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state))
  }
}

export const patchDemoState = (partial: Partial<DemoState>) => {
  const next = { ...readDemoState(), ...partial }
  writeDemoState(next)
  return next
}

export async function generatePlan(text: string, daysAhead = 7): Promise<PlannerResponsePayload> {
  await delay(180)
  const title = text.trim() || 'Prepare demo by Friday'
  const parsedTasks: AITask[] = [
    { id: 'task-1', title: 'Presentation slides', description: `Primary focus for ${title}`, priority_score: 9, priority: 'high', estimated_hours: 3.5, due_days: 1, category: 'delivery', tags: ['demo', 'priority'] },
    { id: 'task-2', title: 'Bug fixing pass', description: `Stabilize the core experience for ${title}`, priority_score: 8, priority: 'high', estimated_hours: 2.5, due_days: 1, category: 'engineering', tags: ['demo'] },
    { id: 'task-3', title: 'Documentation sweep', description: `Wrap up the launch story for ${title}`, priority_score: 5, priority: 'medium', estimated_hours: 1.5, due_days: 2, category: 'ops', tags: ['demo'] },
  ]
  return {
    parsed_tasks: parsedTasks,
    schedule: {
      planned_days: [
        { day: 'Today', focus: 'Delivery sprint', tasks: ['Presentation slides', 'Bug fixing pass'], estimated_hours: 5.5, rationale: 'Best focus before the afternoon review.' },
        { day: 'Tomorrow', focus: 'Polish and launch', tasks: ['Documentation sweep'], estimated_hours: 2.5, rationale: 'Protect the final review window.' },
      ],
      total_estimated_hours: 8,
      generated_at: new Date().toISOString(),
    },
    risk_report: {
      overall_risk: 'medium',
      score: 34,
      reasons: ['Presentation deadline is close', 'Testing and polish are still pending'],
      recommended_actions: ['Protect the first deep work block', 'Cut non-critical polish', 'Save 30 minutes for review'],
    },
    coach_advice: {
      summary: `The plan for ${title} is balanced and realistic.`,
      next_action: 'Start the presentation slides block immediately.',
      guidance: ['Work in 45-minute focus sessions', 'Take a 10-minute reset after each block', 'Keep one buffer slot for surprises'],
      confidence: 0.92,
    },
    notes: ['Protect 90 minutes for deep work before noon.', 'Keep 1 hour for testing and review.', 'Move documentation after the presentation block.'],
  }
}

export async function generateCoach(prompt: string): Promise<CoachAdvice> {
  await delay(220)
  const text = prompt.toLowerCase()
  if (text.includes('first')) {
    return { summary: 'Start with Presentation Slides.', next_action: 'Focus 45 minutes. Take a break. Continue Documentation.', guidance: ['Open the slide outline first', 'Capture the story arc', 'Leave 15 minutes for polish'], confidence: 0.91 }
  }
  if (text.includes('summarize')) {
    return { summary: 'Pending tasks: 5. High priority: 2. Risk: Medium. Estimated completion: Today 6 PM.', next_action: 'Finish the deck and finalize the testing pass.', guidance: ['Close the loop on the highest-priority work', 'Protect the next deep work block', 'Review the timeline before dinner'], confidence: 0.9 }
  }
  if (text.includes('recover')) {
    return { summary: 'Postpone low-priority tasks. Focus presentation. Skip documentation until tomorrow.', next_action: 'Reset the plan and front-load the most valuable work.', guidance: ['Cut the non-essential polish', 'Work in one sprint block', 'Keep recovery time protected'], confidence: 0.88 }
  }
  return { summary: 'Keep moving with the highest-value task and preserve your focus window.', next_action: 'Complete the next 45-minute sprint before changing direction.', guidance: ['Use small checkpoints', 'Protect your calendar block', 'Avoid context switching'], confidence: 0.86 }
}

export async function generateAnalytics(): Promise<DemoAnalyticsData> {
  await delay(120)
  return {
    completion: 84,
    focusHours: '6h 40m',
    prediction: 94,
    riskScore: 36,
    predictedFinish: 'Today 6:30 PM',
    trend: [
      { name: 'Mon', focus: 4, completion: 68 },
      { name: 'Tue', focus: 5.6, completion: 74 },
      { name: 'Wed', focus: 6.1, completion: 81 },
      { name: 'Thu', focus: 6.8, completion: 87 },
      { name: 'Fri', focus: 7.2, completion: 92 },
    ],
    distribution: [
      { name: 'Deep work', value: 42 },
      { name: 'Meetings', value: 18 },
      { name: 'Admin', value: 15 },
      { name: 'Recovery', value: 25 },
    ],
  }
}

export async function generateCalendar(): Promise<DemoCalendarData> {
  await delay(120)
  return {
    events: [
      { title: 'Design Review', time: '09:00', busy: true, desc: 'Team review' },
      { title: 'Deep Work Block', time: '10:00', busy: true, desc: 'Focused build' },
      { title: 'Lunch Break', time: '12:00', busy: false, desc: 'Personal time' },
      { title: 'Client Call', time: '14:00', busy: true, desc: 'Stakeholder sync' },
      { title: 'Project Planning', time: '15:00', busy: true, desc: 'Sprint prep' },
    ],
    slots: [
      { time: '08:00', duration: '1h' },
      { time: '13:00', duration: '1.5h' },
      { time: '16:30', duration: '2h' },
      { time: '18:00', duration: '3h' },
      { time: '20:00', duration: '2.5h' },
    ],
    focusHours: '3.5h',
    conflicts: ['Meeting overlaps deep work', 'Presentation review stack'],
  }
}

export async function generateReview(): Promise<{ title: string; summary: string; recommendations: string[]; predictedFinish: string }> {
  await delay(160)
  return {
    title: 'AI Review Report',
    summary: 'The current plan is realistic and the risk profile is manageable.',
    recommendations: ['Protect the next deep work block', 'Queue the presentation review early', 'Keep one small buffer for testing'],
    predictedFinish: 'Today 6:30 PM',
  }
}

export async function generateRescue(): Promise<DemoRescuePlan> {
  await delay(150)
  return {
    recoveryPercent: 76,
    estimatedFinish: 'Today 6:15 PM',
    priorityTasks: ['Presentation slides', 'Bug fixing pass', 'Launch checklist'],
    postpone: ['Extra documentation', 'Optional polish'],
    remove: ['Nice-to-have visuals', 'Low-value admin'],
    timeline: ['09:00 - cut scope', '10:00 - sprint on slides', '13:00 - fix shipping gaps', '15:30 - final review'],
    focusStrategy: ['Protect the first 90 minutes', 'Ship the essentials first', 'Leave 30 minutes for review'],
    motivation: 'You are still on pace. Focus on the must-have experience and ship with confidence.',
  }
}

export async function generateTasks(): Promise<DemoTaskItem[]> {
  await delay(120)
  return [
    makeTask('1', 'Write unit tests', 'High', 'todo', 'Today', 'Suggested priority: High', 'engineering', '2h'),
    makeTask('2', 'Prepare slides', 'Medium', 'in-progress', 'Tomorrow', 'Suggested priority: High', 'delivery', '1h 30m'),
    makeTask('3', 'Draft follow-up email', 'Low', 'done', 'Fri', 'Suggested priority: Low', 'ops', '30m'),
  ]
}

export async function generateSearch(query: string, state: DemoState): Promise<DemoSearchResult[]> {
  await delay(80)
  const q = query.toLowerCase().trim()
  if (!q) return []
  const results: DemoSearchResult[] = []
  const sections = [
    { section: 'Tasks', title: 'Write unit tests', excerpt: 'High priority task queued for today.', href: '/tasks' },
    { section: 'Timeline', title: 'Presentation slides', excerpt: 'Deep-work block planned for the morning.', href: '/planner' },
    { section: 'Analytics', title: 'Completion trend', excerpt: 'Projected completion is trending upward.', href: '/analytics' },
    { section: 'Coach', title: 'What should I do first?', excerpt: 'The coach recommends starting with the deck.', href: '/coach' },
    { section: 'Calendar', title: 'Design Review', excerpt: 'Meeting conflict is visible in the calendar view.', href: '/calendar' },
    { section: 'Planner', title: 'Focus strategy', excerpt: 'Recommended block order is already optimized.', href: '/planner' },
  ]
  sections.forEach((item) => {
    const haystack = `${item.section} ${item.title} ${item.excerpt}`.toLowerCase()
    if (haystack.includes(q)) results.push(item)
  })
  return results.slice(0, 6)
}

export function emitDemoUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('deadlineai:update'))
  }
}
