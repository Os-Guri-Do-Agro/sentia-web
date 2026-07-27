import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const data = searchParams.get('data')?.trim()
    const query =
      data != null && data !== '' ? `?data=${encodeURIComponent(data)}` : ''

    const response = await api(`/relatorio-semestral/empresa/plano-acao${query}`, {
      method: 'GET',
    })

    return NextResponse.json(response)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
