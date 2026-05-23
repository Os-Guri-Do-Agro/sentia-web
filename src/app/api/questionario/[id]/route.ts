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
    const dataEmissaoRelatorio = searchParams.get('dataEmissaoRelatorio')?.trim()
    const query =
      dataEmissaoRelatorio != null && dataEmissaoRelatorio !== ''
        ? `?dataEmissaoRelatorio=${encodeURIComponent(dataEmissaoRelatorio)}`
        : ''

    const data = await api(`/questionario/${id}${query}`, {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params

    if (!id) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const data = await api(`/questionario/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
