import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(
  _request: Request,
  context: { params: Promise<{ questionarioId: string }> },
) {
  try {
    const { questionarioId } = await context.params
    if (!questionarioId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }
    const data = await api(
      `/plano-acao/questionario/${encodeURIComponent(questionarioId)}`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
