import { http } from '@/services/http'
import type {
  CurrentUserResponse,
  LoginCredentials,
  LoginResponse,
  MessageResponse,
} from '@/types/auth'

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await http.post<LoginResponse>('/auth/login', credentials)
    return data
  },

  async currentUser(): Promise<CurrentUserResponse> {
    const { data } = await http.get<CurrentUserResponse>('/auth/me')
    return data
  },

  async logout(): Promise<MessageResponse> {
    const { data } = await http.post<MessageResponse>('/auth/logout')
    return data
  },
}
