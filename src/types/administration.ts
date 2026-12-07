import type { ConsultationQuery, ConsultationResponse } from '@/types/consultation'

export interface Permission {
  idPerm: string
  libelle: string
  descriptionPerm: string | null
}

export interface RolePermissionAssignment {
  roleId: string
  permissionId: string
  permission: Permission
}

export interface Role {
  idRole: string
  nomRole: string
  descriptionRole: string | null
  isUnique: boolean
  isActive: boolean
  rolePermissions?: RolePermissionAssignment[]
}

export interface UserRoleAssignment {
  userId: string
  roleId: string
  role: Role
}

export interface UserPermissionAssignment {
  userId: string
  permissionId: string
  permission: Permission
}

export interface UserRecord {
  idUser: string
  userName: string
  email: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface UserDetail extends UserRecord {
  userRoles: UserRoleAssignment[]
  userPermissions: UserPermissionAssignment[]
}

export interface CreatedUser extends UserRecord {
  userRoles: UserRoleAssignment[]
}

export type UserListQuery = ConsultationQuery<'userName' | 'email' | 'idUser', { isActive?: boolean; roleId?: string }>
export type RoleListQuery = ConsultationQuery<'nomRole' | 'isActive', { isActive?: boolean }>
export type PermissionListQuery = ConsultationQuery<'libelle'>

export type UserListResponse = ConsultationResponse<UserRecord>
export type RoleListResponse = ConsultationResponse<Role>
export type PermissionListResponse = ConsultationResponse<Permission>

export interface CreateUserInput {
  userName: string
  email: string
  password: string
  roleId?: string
}

export interface UpdateUserInput {
  userName?: string
  email?: string
}

export interface CreateRoleInput {
  nomRole: string
  descriptionRole?: string
}

export type UpdateRoleInput = Partial<CreateRoleInput>

export interface CreatePermissionInput {
  libelle: string
  descriptionPerm?: string
}

export type UpdatePermissionInput = Partial<CreatePermissionInput>
