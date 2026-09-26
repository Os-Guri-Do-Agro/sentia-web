import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ submoduloId: string }> },
) {
  try {
    const { submoduloId } = await context.params
    if (!submoduloId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }
    const body = await request.json()
    const data = await api(
      `/treinamento/submodulos/${encodeURIComponent(submoduloId)}/progresso`,
      {
        method: 'PATCH',
        body: JSON.stringify(body),
      },
    )
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
