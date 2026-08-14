import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function proxyJson(path: string, init: RequestInit = {}) {
  try {
    const data = await api(path, init)
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}

export async function proxyFormData(path: string, request: Request) {
  try {
    const formData = await request.formData()
    const data = await api(path, { method: 'POST', body: formData })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
