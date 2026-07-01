import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ documentoTrabalhistaId: string }> },
) {
  try {
    const { documentoTrabalhistaId } = await context.params
    if (!documentoTrabalhistaId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const body = (await request.json()) as { possui?: unknown }
    if (typeof body.possui !== 'boolean') {
      return NextResponse.json({ error: 'Campo possui deve ser booleano' }, { status: 400 })
    }

    const data = await api(
      `/documento-trabalhista/empresa/${encodeURIComponent(documentoTrabalhistaId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ possui: body.possui }),
      },
    )

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
