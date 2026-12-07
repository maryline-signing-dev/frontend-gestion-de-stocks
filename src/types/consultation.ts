export interface ConsultationQuery<SortField extends string, Filters extends Record<string, unknown> = Record<string, unknown>> {
  page: number
  limit: number
  search?: string
  sortBy?: SortField
  sortOrder: 'asc' | 'desc'
  groupBy?: string
  filters?: Filters
}

export interface ConsultationGroup<T> {
  group: string
  count: number
  data: T[]
}

export interface ConsultationResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  groups?: ConsultationGroup<T>[]
}

export interface MessageResponse {
  message: string
}
