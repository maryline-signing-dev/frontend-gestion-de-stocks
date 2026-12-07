import axios from 'axios'

interface ApiErrorResponse {
  message?: unknown
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
    if (error.code === 'ECONNABORTED') return 'Le serveur met trop de temps à répondre.'
    if (!error.response) return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
  }

  return fallback
}
