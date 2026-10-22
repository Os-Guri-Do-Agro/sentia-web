import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const tipo = searchParams.get('tipo')
    if (tipo !== 'norma_vigente' && tipo !== 'atualizacao') {
      return NextResponse.json({ message: 'Tipo inválido' }, { status: 400 })
    }

    const qs = new URLSearchParams()
    qs.set('tipo', tipo)
    qs.set('ordem', searchParams.get('ordem') === 'asc' ? 'asc' : 'desc')
    qs.set('page', String(Math.max(1, Number(searchParams.get('page') ?? '1') || 1)))
    qs.set(
      'pageSize',
      String(
        Math.min(100, Math.max(1, Number(searchParams.get('pageSize') ?? '12') || 12)),
      ),
    )

    const categoriaCodigo = searchParams.get('categoriaCodigo')?.trim()
    if (categoriaCodigo) qs.set('categoriaCodigo', categoriaCodigo)

    const orgaoCodigo = searchParams.get('orgaoCodigo')?.trim()
    if (orgaoCodigo) qs.set('orgaoCodigo', orgaoCodigo)

    const q = searchParams.get('q')?.trim()
    if (q) qs.set('q', q)

    const data = await api(`/atualizacao-trabalhista/feed?${qs.toString()}`, {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
