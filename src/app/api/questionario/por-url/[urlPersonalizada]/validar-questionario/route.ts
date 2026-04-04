import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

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
      `/questionario/por-url/${encodeURIComponent(urlPersonalizada)}/validar-questionario`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
