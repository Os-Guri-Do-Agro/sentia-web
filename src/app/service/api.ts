import { cookies } from 'next/headers'

const BASE_URL = process.env.API_URL

export async function api(path: string, options: RequestInit = {}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbW42YzJ2enowMDAwMXhwOGZ4aWZoNG5uIiwidXNlcklkIjoiY21uNmMydnp6MDAwMDF4cDhmeGlmaDRubiIsInJvbGUiOiJhZG1pbiIsInVzZXIiOnsiaWQiOiJjbW42YzJ2enowMDAwMXhwOGZ4aWZoNG5uIiwibm9tZSI6Ikx1w61zIiwiZW1haWwiOiJhZG1pbiJ9LCJpYXQiOjE3NzQ0NjA2OTF9.qKA04CJmLZAmfuOk5mFeYoH-9UCL4vMBHGlzQBZGM3U'

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },

    cache: 'no-store',
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`[${res.status}] ${res.url} — ${body}`)
  }

  return res.json()
}