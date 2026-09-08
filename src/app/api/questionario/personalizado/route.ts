import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

type CreatePersonalizadoBody = {
  titulo?: unknown
  status?: unknown
  ativo?: unknown
  ehModelo?: unknown
  perguntas?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreatePersonalizadoBody

    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : ''
    const status = typeof body.status === 'string' ? body.status.trim() : ''
    if (!titulo) {
      return NextResponse.json({ error: 'Informe o título do questionário.' }, { status: 400 })
    }
    if (!status) {
      return NextResponse.json({ error: 'Informe o status do questionário.' }, { status: 400 })
    }
    if (typeof body.ativo !== 'boolean') {
      return NextResponse.json({ error: 'Informe se o questionário está ativo.' }, { status: 400 })
    }

    const data = await api('/questionario/personalizado', {
      method: 'POST',
      body: JSON.stringify(body),
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
