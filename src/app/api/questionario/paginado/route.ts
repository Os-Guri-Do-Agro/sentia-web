import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

function parseAtivo(raw: string | null): boolean | undefined {
  if (raw === null || raw === '') return undefined
  const v = raw.toLowerCase()
  if (v === 'true' || v === '1') return true
  if (v === 'false' || v === '0') return false
  return undefined
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page') ?? '1'))
    const size = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') ?? '10')))
    let ativo = parseAtivo(searchParams.get('ativo'))
    
    if (ativo === undefined) {
      ativo = true
    }

    const qs = new URLSearchParams()
    qs.set('ativo', String(ativo))
    qs.set('page', String(page))
    qs.set('pageSize', String(size))
    const situacao = searchParams.get('situacao')?.trim()
    if (situacao) {
      qs.set('situacao', situacao)
    }
    const data = await api(`/questionario/paginado?${qs.toString()}`, { method: 'GET' })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
