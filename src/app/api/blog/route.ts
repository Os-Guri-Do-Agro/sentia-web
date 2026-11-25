import { NextRequest, NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: NextRequest) {
  try {
    const qs = request.nextUrl.searchParams.toString()
    const data = await api(`/blog${qs ? `?${qs}` : ''}`, { method: 'GET' }, { auth: false })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
