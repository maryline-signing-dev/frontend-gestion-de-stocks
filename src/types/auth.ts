export interface AuthRole {
  idRole: string
  nomRole: string
  isUnique: boolean
  isActive: boolean
}

export interface AuthUser {
  idUser: string
  userName: string
  email: string
  isActive: boolean
  roles: AuthRole[]
  permissions: string[]
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  message: string
  token: string
  expiresAt: string
  inactivityMs: number
  maxAgeMs: number
  user: AuthUser
}

export interface CurrentUserResponse {
  user: AuthUser
}

export interface MessageResponse {
  message: string
}
