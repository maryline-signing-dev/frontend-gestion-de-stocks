import { http } from '@/services/http'
import type {
  CreatePermissionInput,
  Permission,
  PermissionListQuery,
  PermissionListResponse,
  UpdatePermissionInput,
} from '@/types/administration'

export const permissionService = {
  async list(query: PermissionListQuery): Promise<PermissionListResponse> {
    const { data } = await http.get<PermissionListResponse>('/permissions', { params: query })
    return data
  },
  async get(id: string): Promise<Permission> {
    const { data } = await http.get<Permission>(`/permissions/${encodeURIComponent(id)}`)
    return data
  },
  async create(input: CreatePermissionInput): Promise<Permission> {
    const { data } = await http.post<Permission>('/permissions', input)
    return data
  },
  async update(id: string, input: UpdatePermissionInput): Promise<Permission> {
    const { data } = await http.put<Permission>(`/permissions/${encodeURIComponent(id)}`, input)
    return data
  },
}
