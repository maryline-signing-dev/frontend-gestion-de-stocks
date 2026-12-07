import { http } from '@/services/http'
import type { AnalysisPeriod, AvailabilityAnalysis, RotationAnalysis, RuptureAnalysis } from '@/types/analysis'

export const analysisService = {
  async availability(productId: string, at?: string): Promise<AvailabilityAnalysis> {
    const { data } = await http.get<AvailabilityAnalysis>(`/availability/${encodeURIComponent(productId)}`, { params: at ? { at } : undefined })
    return data
  },
  async rotation(productId: string, period: AnalysisPeriod): Promise<RotationAnalysis> {
    const { data } = await http.get<RotationAnalysis>(`/rotation/${encodeURIComponent(productId)}`, { params: period })
    return data
  },
  async rupture(productId: string, period: AnalysisPeriod): Promise<RuptureAnalysis> {
    const { data } = await http.get<RuptureAnalysis>(`/ruptures/${encodeURIComponent(productId)}`, { params: period })
    return data
  },
}
