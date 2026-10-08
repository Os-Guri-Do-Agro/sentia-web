import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

type MarcarOpcoesBody = {
  opcaoIds?: unknown
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params
    if (!id?.trim()) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const body = (await request.json()) as MarcarOpcoesBody
    if (!Array.isArray(body.opcaoIds)) {
      return NextResponse.json({ error: 'Informe as opções marcadas.' }, { status: 400 })
    }

    const opcaoIds = body.opcaoIds.filter(
      (item): item is string => typeof item === 'string' && item.trim().length > 0,
    ).map((item) => item.trim())

    const data = await api(
      `/template-departamento/personalizado/${encodeURIComponent(id)}/marcadas`,
      {
        method: 'PUT',
        body: JSON.stringify({ opcaoIds }),
      },
    )

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
