import { useMutation, useQueryClient } from '@tanstack/react-query'
import { generatePlan } from '../services/ai'

export function useAIPlanner() {
  const qc = useQueryClient()

  const mutation = useMutation((payload: { text: string; daysAhead?: number }) => generatePlan(payload.text, payload.daysAhead ?? 7), {
    onSuccess(data) {
      // store latest plan in cache
      qc.setQueryData(['ai', 'latest-plan'], data)
    },
  })

  return mutation
}
