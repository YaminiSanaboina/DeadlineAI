export const mockTasks = [
  { id: 'task-1', title: 'Finalize presentation deck', due: 'Today', priority: 'High', status: 'in-progress' },
  { id: 'task-2', title: 'Prepare interview answers', due: 'Tomorrow', priority: 'Medium', status: 'todo' },
  { id: 'task-3', title: 'Review roadmap notes', due: 'Fri', priority: 'Low', status: 'todo' },
  { id: 'task-4', title: 'Ship sprint summary', due: 'Mon', priority: 'High', status: 'todo' },
]

export const mockSchedule = [
  { id: 'slot-1', title: 'Deep Work', time: '09:00 - 09:45', type: 'focus' },
  { id: 'slot-2', title: 'Design review', time: '11:00 - 11:30', type: 'meeting' },
  { id: 'slot-3', title: 'Break', time: '15:00 - 15:15', type: 'break' },
]

export const mockInsights = [
  { title: 'Priority shift', detail: 'The presentation is now your most urgent deadline and should be protected this afternoon.' },
  { title: 'Suggested rescue', detail: 'Trim the agenda to the top 3 slides and schedule a 25-minute focus sprint.' },
]

export const mockNotifications = [
  { id: 'n1', title: 'Deadline risk rising', message: 'Presentation deck is projected to miss by 12%.', time: '5m ago' },
  { id: 'n2', title: 'Planner updated', message: 'Two focus sessions were placed in your calendar.', time: '18m ago' },
]

export const mockAnalytics = {
  productivity: 76,
  completionRate: 82,
  focusTime: '6h 40m',
  deadlineTrend: 'Improving',
}

export const mockCoachMessages = [
  { id: 1, from: 'ai', text: 'You have two good windows for deep work before the presentation deadline.' },
  { id: 2, from: 'user', text: 'Help me get faster progress.' },
]

export const mockCalendarEvents = [
  { id: 'c1', title: 'Interview prep', time: 'Sat 10:00' },
  { id: 'c2', title: 'Project sync', time: 'Mon 14:00' },
]
