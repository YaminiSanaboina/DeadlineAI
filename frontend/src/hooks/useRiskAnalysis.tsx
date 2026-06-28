import { useQuery } from '@tanstack/react-query'

export function useRiskAnalysis() {
  return useQuery(['ai', 'latest-plan', 'risk'], () => null, { enabled: false, select: (d: any) => d?.risk_report })
}
