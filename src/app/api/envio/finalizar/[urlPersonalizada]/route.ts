import { NextResponse } from 'next/server'
import { api } from '@/app/service/api'

export async function POST(
  request: Request,
  context: { params: Promise<{ urlPersonalizada: string }> },
) {
  try {
    const body = await request.json()
    const { urlPersonalizada } = await context.params
    const respostas: unknown = body?.respostas

    if (!urlPersonalizada || typeof urlPersonalizada !== 'string') {
      return NextResponse.json({ error: 'urlPersonalizada inválida' }, { status: 400 })
    }

    const data = await api(`/questionario/finalizar-envio/${encodeURIComponent(urlPersonalizada)}`, {
      method: 'POST',
      body: JSON.stringify({ respostas }),
    })

    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

