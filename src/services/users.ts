import { http } from '@/services/http'
import type {
  CreateUserInput,
  CreatedUser,
  PermissionListQuery,
  PermissionListResponse,
  RoleListQuery,
  RoleListResponse,
  UpdateUserInput,
  UserDetail,
  UserListQuery,
  UserListResponse,
  UserRecord,
} from '@/types/administration'
import type { MessageResponse } from '@/types/consultation'

export const userService = {
  async list(query: UserListQuery): Promise<UserListResponse> {
    const { data } = await http.get<UserListResponse>('/users', { params: query })
    return data
  },
  async get(id: string): Promise<UserDetail> {
    const { data } = await http.get<UserDetail>(`/users/${encodeURIComponent(id)}`)
    return data
  },
  async create(input: CreateUserInput): Promise<CreatedUser> {
    const { data } = await http.post<CreatedUser>('/users', input)
    return data
  },
  async update(id: string, input: UpdateUserInput): Promise<UserRecord> {
    const { data } = await http.put<UserRecord>(`/users/${encodeURIComponent(id)}`, input)
    return data
  },
  async setActive(id: string, active: boolean): Promise<MessageResponse & { user: UserRecord }> {
    const { data } = await http.patch<MessageResponse & { user: UserRecord }>(`/users/${encodeURIComponent(id)}/${active ? 'enable' : 'disable'}`)
    return data
  },
  async assignRole(id: string, roleId: string): Promise<void> {
    await http.post(`/users/${encodeURIComponent(id)}/roles`, { roleId })
  },
  async removeRole(id: string, roleId: string): Promise<MessageResponse> {
    const { data } = await http.delete<MessageResponse>(`/users/${encodeURIComponent(id)}/roles/${encodeURIComponent(roleId)}`)
    return data
  },
  async assignPermission(id: string, permissionId: string): Promise<void> {
    await http.post(`/users/${encodeURIComponent(id)}/permissions`, { permissionId })
  },
  async removePermission(id: string, permissionId: string): Promise<MessageResponse> {
    const { data } = await http.delete<MessageResponse>(`/users/${encodeURIComponent(id)}/permissions/${encodeURIComponent(permissionId)}`)
    return data
  },
  async availableRoles(query: RoleListQuery): Promise<RoleListResponse> {
    const { data } = await http.get<RoleListResponse>('/roles', { params: query })
    return data
  },
  async availablePermissions(query: PermissionListQuery): Promise<PermissionListResponse> {
    const { data } = await http.get<PermissionListResponse>('/permissions', { params: query })
    return data
  },
}
