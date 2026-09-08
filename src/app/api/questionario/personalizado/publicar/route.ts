import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

type PublicarBody = {
  modeloId?: unknown
  titulo?: unknown
  dataInicio?: unknown
  dataFim?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PublicarBody

    const modeloId = typeof body.modeloId === 'string' ? body.modeloId.trim() : ''
    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : ''
    const dataInicio = typeof body.dataInicio === 'string' ? body.dataInicio.trim() : ''
    const dataFim = typeof body.dataFim === 'string' ? body.dataFim.trim() : ''

    if (!modeloId) {
      return NextResponse.json({ error: 'Informe o modelo a publicar.' }, { status: 400 })
    }
    if (!titulo) {
      return NextResponse.json({ error: 'Informe o título do questionário.' }, { status: 400 })
    }
    if (!dataInicio || !dataFim) {
      return NextResponse.json({ error: 'Informe a duração do questionário.' }, { status: 400 })
    }

    const data = await api('/questionario/personalizado/publicar', {
      method: 'POST',
      body: JSON.stringify({ modeloId, titulo, dataInicio, dataFim }),
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
