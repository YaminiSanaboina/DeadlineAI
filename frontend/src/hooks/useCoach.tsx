import { useQuery } from '@tanstack/react-query'

export function useCoach() {
  return useQuery(['ai', 'latest-plan', 'coach'], () => null, { enabled: false, select: (d: any) => d?.coach_advice })
}
