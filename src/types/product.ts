export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
export type ProductSortField = 'designation' | 'createdAt' | 'referenceDate' | 'referenceQuantity' | 'status'
export type SortOrder = 'asc' | 'desc'
export type ProductGroupField = 'status' | 'allowIncoming' | 'allowOutgoing' | 'unit'

export interface ProductFilters {
  status?: ProductStatus
  allowIncoming?: boolean
  allowOutgoing?: boolean
  unit?: string
}

export interface Product {
  idProduct: string
  designation: string
  description: string | null
  unit: string
  referenceQuantity: number | string
  referenceDate: string
  price: number | string | null
  status: ProductStatus
  allowIncoming: boolean
  allowOutgoing: boolean
  createdAt: string
  updatedAt: string
  _count?: { flows: number }
}

export interface ProductInput {
  designation: string
  description?: string
  unit: string
  referenceQuantity: number
  referenceDate: string
  price?: number
  allowIncoming?: boolean
  allowOutgoing?: boolean
  confirmSimilarDesignation?: boolean
}

export interface ProductUpdateInput extends Partial<ProductInput> {}

export interface ProductListQuery {
  page: number
  limit: number
  search?: string
  filters?: ProductFilters
  sortBy: ProductSortField
  sortOrder: SortOrder
  groupBy?: ProductGroupField
}

export interface ProductGroup {
  group: string
  count: number
  data: Product[]
}

export interface ProductListResponse {
  data: Product[]
  groups?: ProductGroup[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface SimilarProduct {
  idProduct: string
  designation: string
}

export interface ProductApiErrorBody {
  message?: unknown
  similar?: SimilarProduct
}
