import { NextResponse } from 'next/server'
import { api } from '@/app/service/api'

export async function GET(
  _request: Request,
  context: { params: Promise<{ urlPersonalizada: string }> },
) {
  try {
    const { urlPersonalizada } = await context.params

    if (!urlPersonalizada) {
      return NextResponse.json({ error: 'urlPersonalizada inválida' }, { status: 400 })
    }

    const data = await api(
      `/secao/por-url-questionario/${encodeURIComponent(urlPersonalizada)}`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
