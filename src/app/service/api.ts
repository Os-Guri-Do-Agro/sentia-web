import { cookies } from 'next/headers'

const BASE_URL = process.env.API_URL

export async function api(path: string, options: RequestInit = {}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbW41YWM0ZWYwMDAwMXhud2VnbjllMjMyIiwidXNlcklkIjoiY21uNWFjNGVmMDAwMDF4bndlZ245ZTIzMiIsInJvbGUiOiJ1c2VyIiwidXNlciI6eyJpZCI6ImNtbjVhYzRlZjAwMDAxeG53ZWduOWUyMzIiLCJub21lIjoiTHXDrXMgR3VzdGF2byIsImVtYWlsIjoiYWRtaW4ifSwiaWF0IjoxNzc0Mzk3Mjk2fQ.tzx4Av9CCjmpl-Lie9df_IbB6EieeGfAaMmT3msEmy4'

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },

    // 🔥 importante no Next
    cache: 'no-store', // ou use revalidate depois
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`[${res.status}] ${res.url} — ${body}`)
  }

  return res.json()
}