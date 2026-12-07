import axios from 'axios'

let sessionToken: string | null = null
let unauthorizedHandler: (() => void) | null = null

export function setSessionToken(token: string | null): void {
  sessionToken = token
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

function readBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback
  return value.toLowerCase() === 'true'
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || '/api',
  timeout: 15_000,
  withCredentials: readBoolean(import.meta.env.VITE_API_WITH_CREDENTIALS, false),
  headers: { Accept: 'application/json' },
})

http.interceptors.request.use((config) => {
  if (sessionToken) config.headers.set('Authorization', `Bearer ${sessionToken}`)
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && sessionToken) {
      unauthorizedHandler?.()
      window.dispatchEvent(new Event('spads:session-expired'))
    }
    return Promise.reject(error)
  },
)
