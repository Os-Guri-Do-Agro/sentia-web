import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params

    if (!id) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const { searchParams } = new URL(request.url)
    const page = searchParams.get('page') ?? '1'
    const query = Number.isFinite(Number(page)) ? `?page=${encodeURIComponent(page)}` : '?page=1'

    const data = await api(`/questionario/${id}/respostas-sugestao${query}`, {
      method: 'GET',
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
