import { NextResponse } from 'next/server'
import { api } from '@/app/service/api'

export async function GET(
  _request: Request,
  context: { params: Promise<{ questionarioId: string }> },
) {
  try {
    const { questionarioId } = await context.params

    if (!questionarioId) {
      return NextResponse.json({ error: 'questionarioId inválido' }, { status: 400 })
    }

    const data = await api(
      `/secao/get-by-questionarioId/${encodeURIComponent(questionarioId)}`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
