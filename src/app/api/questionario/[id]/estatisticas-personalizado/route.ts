import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params

    if (!id?.trim()) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const data = await api(
      `/questionario/${encodeURIComponent(id)}/estatisticas-personalizado`,
      { method: 'GET' },
    )

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
