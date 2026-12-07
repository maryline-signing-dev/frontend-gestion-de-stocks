import { http } from '@/services/http'
import type { CreateFlowInput, FlowListQuery, FlowListResponse, FlowStatus, StockFlow, UpdateFlowInput } from '@/types/flow'

export const flowService = {
  async list(query: FlowListQuery): Promise<FlowListResponse> {
    const { data } = await http.get<FlowListResponse>('/flows', { params: query })
    return data
  },
  async get(id: string): Promise<StockFlow> {
    const { data } = await http.get<StockFlow>(`/flows/${encodeURIComponent(id)}`)
    return data
  },
  async create(input: CreateFlowInput): Promise<StockFlow> {
    const { data } = await http.post<StockFlow>('/flows', input)
    return data
  },
  async update(id: string, input: UpdateFlowInput): Promise<StockFlow> {
    const { data } = await http.put<StockFlow>(`/flows/${encodeURIComponent(id)}`, input)
    return data
  },
  async setStatus(id: string, status: Exclude<FlowStatus, 'PLANNED'>): Promise<StockFlow> {
    const { data } = await http.patch<StockFlow>(`/flows/${encodeURIComponent(id)}/status`, { status })
    return data
  },
  async cancel(id: string): Promise<StockFlow> {
    const { data } = await http.patch<StockFlow>(`/flows/${encodeURIComponent(id)}/cancel`)
    return data
  },
}
