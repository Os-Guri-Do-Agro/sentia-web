import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

type IncluirOpcaoBody = {
  nome?: unknown
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params
    if (!id?.trim()) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const body = (await request.json()) as IncluirOpcaoBody
    const nome = typeof body.nome === 'string' ? body.nome.trim() : ''
    if (!nome || nome.length > 200) {
      return NextResponse.json(
        { error: 'Informe o nome do departamento com até 200 caracteres.' },
        { status: 400 },
      )
    }

    const data = await api(
      `/template-departamento/personalizado/${encodeURIComponent(id)}/opcoes`,
      {
        method: 'POST',
        body: JSON.stringify({ nome }),
      },
    )

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
