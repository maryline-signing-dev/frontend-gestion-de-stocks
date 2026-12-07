import axios from 'axios'
import { http } from '@/services/http'
import type {
  Product,
  ProductApiErrorBody,
  ProductInput,
  ProductListQuery,
  ProductListResponse,
  ProductStatus,
  ProductUpdateInput,
  SimilarProduct,
} from '@/types/product'

export class SimilarProductError extends Error {
  constructor(readonly similar: SimilarProduct) {
    super('Une désignation similaire existe.')
    this.name = 'SimilarProductError'
  }
}

function rethrowProductError(error: unknown): never {
  if (axios.isAxiosError<ProductApiErrorBody>(error) && error.response?.status === 409) {
    const similar = error.response.data?.similar
    if (similar && typeof similar.idProduct === 'string' && typeof similar.designation === 'string') {
      throw new SimilarProductError(similar)
    }
  }
  throw error
}

export const productService = {
  async list(query: ProductListQuery): Promise<ProductListResponse> {
    const { data } = await http.get<ProductListResponse>('/products', { params: query })
    return data
  },

  async get(id: string): Promise<Product> {
    const { data } = await http.get<Product>(`/products/${encodeURIComponent(id)}`)
    return data
  },

  async create(input: ProductInput): Promise<Product> {
    try {
      const { data } = await http.post<Product>('/products', input)
      return data
    } catch (error: unknown) {
      rethrowProductError(error)
    }
  },

  async update(id: string, input: ProductUpdateInput): Promise<Product> {
    try {
      const { data } = await http.put<Product>(`/products/${encodeURIComponent(id)}`, input)
      return data
    } catch (error: unknown) {
      rethrowProductError(error)
    }
  },

  async setStatus(id: string, status: Exclude<ProductStatus, 'ARCHIVED'>): Promise<Product> {
    const { data } = await http.patch<Product>(`/products/${encodeURIComponent(id)}/status`, { status })
    return data
  },

  async archive(id: string): Promise<Product> {
    const { data } = await http.patch<Product>(`/products/${encodeURIComponent(id)}/archive`)
    return data
  },

  async restore(id: string): Promise<Product> {
    const { data } = await http.patch<Product>(`/products/${encodeURIComponent(id)}/restore`)
    return data
  },
}
