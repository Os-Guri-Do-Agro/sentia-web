import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const dataReferencia = searchParams.get('dataReferencia')?.trim()
    const query =
      dataReferencia != null && dataReferencia !== ''
        ? `?dataReferencia=${encodeURIComponent(dataReferencia)}`
        : ''

    const data = await api(`/questionario/insights-riscos${query}`, {
      method: 'GET',
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
