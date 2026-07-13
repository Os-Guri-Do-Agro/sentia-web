import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

type CombinarBody = {
  titulo?: unknown
  questionarioIds?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CombinarBody

    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : ''
    const questionarioIds = Array.isArray(body.questionarioIds)
      ? body.questionarioIds.filter((id): id is string => typeof id === 'string' && id.trim() !== '')
      : []

    if (!titulo) {
      return NextResponse.json({ error: 'Informe o título do questionário combinado.' }, { status: 400 })
    }

    if (questionarioIds.length < 2) {
      return NextResponse.json(
        { error: 'Selecione ao menos dois questionários para combinar.' },
        { status: 400 },
      )
    }

    const data = await api('/questionario/combinar', {
      method: 'POST',
      body: JSON.stringify({ titulo, questionarioIds }),
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
