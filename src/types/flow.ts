import type { ConsultationGroup, ConsultationQuery, ConsultationResponse } from '@/types/consultation'

export type FlowType = 'INCOMING' | 'OUTGOING'
export type FlowStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
export type FlowSortField = 'movementAt' | 'createdAt' | 'type' | 'status' | 'quantity'
export type FlowGroupField = 'productId' | 'type' | 'status'

export interface FlowProductSummary {
  idProduct: string
  designation: string
  unit: string
}

export interface StockFlow {
  idFlow: string
  productId: string
  type: FlowType
  quantity: number | string
  movementAt: string
  status: FlowStatus
  createdAt: string
  updatedAt: string
  product?: FlowProductSummary
}

export interface FlowListQuery extends ConsultationQuery<FlowSortField, { productId?: string; type?: FlowType; status?: FlowStatus; from?: string; to?: string }> {
  groupBy?: FlowGroupField
}

export interface FlowListResponse extends ConsultationResponse<StockFlow> {
  groups?: ConsultationGroup<StockFlow>[]
}

export interface CreateFlowInput {
  productId: string
  type: FlowType
  quantity: number
  movementAt: string
  status?: FlowStatus
}

export interface UpdateFlowInput {
  quantity?: number
  movementAt?: string
}
