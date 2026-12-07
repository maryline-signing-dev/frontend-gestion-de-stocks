import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authService } from '@/services/auth'
import { setSessionToken, setUnauthorizedHandler } from '@/services/http'
import { getApiErrorMessage } from '@/utils/api-error'
import type { AuthUser, LoginCredentials } from '@/types/auth'

const SESSION_TOKEN_KEY = 'spads.session-token'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const initialized = ref(false)
  const loading = ref(false)
  const restoreError = ref<string | null>(null)
  const isAuthenticated = computed(() => user.value !== null)

  function clearSession(): void {
    user.value = null
    setSessionToken(null)
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY)
  }

  setUnauthorizedHandler(clearSession)

  function saveSession(token: string, currentUser: AuthUser): void {
    setSessionToken(token)
    window.sessionStorage.setItem(SESSION_TOKEN_KEY, token)
    user.value = currentUser
  }

  async function initialize(): Promise<void> {
    if (initialized.value) return
    initialized.value = true

    const token = window.sessionStorage.getItem(SESSION_TOKEN_KEY)
    if (!token) return

    setSessionToken(token)
    try {
      const result = await authService.currentUser()
      user.value = result.user
    } catch (error: unknown) {
      restoreError.value = getApiErrorMessage(error, 'Impossible de vérifier la session.')
      clearSession()
    }
  }

  async function login(credentials: LoginCredentials): Promise<void> {
    loading.value = true
    restoreError.value = null
    try {
      const result = await authService.login(credentials)
      saveSession(result.token, result.user)
    } finally {
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    try {
      if (isAuthenticated.value) await authService.logout()
    } finally {
      clearSession()
    }
  }

  function hasPermission(permission: string): boolean {
    return user.value?.permissions.includes(permission) ?? false
  }

  function hasRole(roleName: string): boolean {
    return user.value?.roles.some(
      (role) => role.isActive && role.nomRole.toLocaleLowerCase('fr') === roleName.toLocaleLowerCase('fr'),
    ) ?? false
  }

  return {
    user,
    initialized,
    loading,
    restoreError,
    isAuthenticated,
    initialize,
    login,
    logout,
    clearSession,
    hasPermission,
    hasRole,
  }
})
