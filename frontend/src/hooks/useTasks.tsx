import { useQuery } from '@tanstack/react-query'

export function useTasks() {
  // Reads the latest cached plan and exposes parsed tasks
  return useQuery(['ai', 'latest-plan'], async () => null, {
    // The data is populated by the planner mutation; this query simply reads cache
    enabled: true,
    select: (data: any) => data?.parsed_tasks ?? [],
  })
}
