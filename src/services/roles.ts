import { http } from '@/services/http'
import type {
  CreateRoleInput,
  PermissionListQuery,
  PermissionListResponse,
  Role,
  RoleListQuery,
  RoleListResponse,
  UpdateRoleInput,
} from '@/types/administration'
import type { MessageResponse } from '@/types/consultation'

export const roleService = {
  async list(query: RoleListQuery): Promise<RoleListResponse> {
    const { data } = await http.get<RoleListResponse>('/roles', { params: query })
    return data
  },
  async get(id: string): Promise<Role> {
    const { data } = await http.get<Role>(`/roles/${encodeURIComponent(id)}`)
    return data
  },
  async create(input: CreateRoleInput): Promise<Role> {
    const { data } = await http.post<Role>('/roles', input)
    return data
  },
  async update(id: string, input: UpdateRoleInput): Promise<Role> {
    const { data } = await http.put<Role>(`/roles/${encodeURIComponent(id)}`, input)
    return data
  },
  async setActive(id: string, active: boolean): Promise<Role> {
    const { data } = await http.patch<{ message: string; role: Role }>(`/roles/${encodeURIComponent(id)}/${active ? 'enable' : 'disable'}`)
    return data.role
  },
  async assignPermission(id: string, permissionId: string): Promise<void> {
    await http.post(`/roles/${encodeURIComponent(id)}/permissions`, { permissionId })
  },
  async removePermission(id: string, permissionId: string): Promise<MessageResponse> {
    const { data } = await http.delete<MessageResponse>(`/roles/${encodeURIComponent(id)}/permissions/${encodeURIComponent(permissionId)}`)
    return data
  },
  async availablePermissions(query: PermissionListQuery): Promise<PermissionListResponse> {
    const { data } = await http.get<PermissionListResponse>('/permissions', { params: query })
    return data
  },
}
