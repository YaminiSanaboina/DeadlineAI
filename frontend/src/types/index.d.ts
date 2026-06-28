export type Task = {
  id: string
  title: string
  description?: string
  due?: string
  priority?: 'Low' | 'Medium' | 'High'
  status?: 'todo' | 'in-progress' | 'done'
}

export type User = {
  id: string
  name: string
  email?: string
}
