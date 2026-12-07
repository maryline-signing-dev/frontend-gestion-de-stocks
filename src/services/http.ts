import axios from 'axios'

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
