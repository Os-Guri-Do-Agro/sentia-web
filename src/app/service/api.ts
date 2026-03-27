import { cookies } from 'next/headers'

const BASE_URL = process.env.API_URL

type ApiErrorBody = {
  message?: string
  error?: string
  statusCode?: number
  [key: string]: unknown
}

export class ApiHttpError extends Error {
  status: number
  url: string
  body: ApiErrorBody | string | null

  constructor(params: {
    status: number
    url: string
    body: ApiErrorBody | string | null
  }) {
    const apiMessage =
      typeof params.body === 'object' && params.body !== null
        ? params.body.message
        : undefined

    super(apiMessage || `Erro na API (${params.status})`)
    this.name = 'ApiHttpError'
    this.status = params.status
    this.url = params.url
    this.body = params.body
  }
}

function tryParseJson(value: string): ApiErrorBody | null {
  try {
    const parsed = JSON.parse(value) as unknown
    if (parsed && typeof parsed === 'object') {
      return parsed as ApiErrorBody
    }
    return null
  } catch {
    return null
  }
}

export function normalizeApiError(error: unknown): {
  status: number
  body: ApiErrorBody
} {
  if (error instanceof ApiHttpError) {
    if (typeof error.body === 'object' && error.body !== null) {
      return {
        status: error.status,
        body: {
          ...error.body,
          statusCode:
            typeof error.body.statusCode === 'number'
              ? error.body.statusCode
              : error.status,
        },
      }
    }

    if (typeof error.body === 'string' && error.body.trim()) {
      return {
        status: error.status,
        body: {
          message: error.body,
          error: 'API_ERROR',
          statusCode: error.status,
        },
      }
    }

    return {
      status: error.status,
      body: {
        message: error.message,
        error: 'API_ERROR',
        statusCode: error.status,
      },
    }
  }

  return {
    status: 500,
    body: {
      message: error instanceof Error ? error.message : 'Erro desconhecido',
      error: 'INTERNAL_SERVER_ERROR',
      statusCode: 500,
    },
  }
}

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
    throw new ApiHttpError({
      status: res.status,
      url: res.url,
      body: tryParseJson(body) ?? body ?? null,
    })
  }

  return res.json()
}