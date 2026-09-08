import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page') ?? '1'))
    const size = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') ?? '10')))

    const qs = new URLSearchParams()
    qs.set('page', String(Number.isFinite(page) ? page : 1))
    qs.set('pageSize', String(Number.isFinite(size) ? size : 10))

    const data = await api(`/questionario/personalizado/paginado?${qs.toString()}`, {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
