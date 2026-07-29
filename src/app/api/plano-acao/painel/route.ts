import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

const AREAS = new Set([
  'NR1',
  'DOC_TRABALHISTA',
  'REGULATORIOS',
  'TRANSPARENCIA_SALARIAL',
])

const STATUS = new Set(['EM_CURSO', 'CONCLUIDA', 'ATRASADA', 'NAO_INICIADO'])

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
    const pageSize = Math.min(
      100,
      Math.max(1, Number(searchParams.get('pageSize') ?? '5') || 5),
    )

    const qs = new URLSearchParams()
    qs.set('page', String(page))
    qs.set('pageSize', String(pageSize))

    const descricao = searchParams.get('descricao')?.trim()
    if (descricao) qs.set('descricao', descricao)

    const area = searchParams.get('area')?.trim()
    if (area) {
      if (!AREAS.has(area)) {
        return NextResponse.json({ message: 'Área inválida' }, { status: 400 })
      }
      qs.set('area', area)
    }

    const responsavelId = searchParams.get('responsavelId')?.trim()
    if (responsavelId) qs.set('responsavelId', responsavelId)

    const status = searchParams.get('status')?.trim()
    if (status) {
      if (!STATUS.has(status)) {
        return NextResponse.json({ message: 'Status inválido' }, { status: 400 })
      }
      qs.set('status', status)
    }

    const data = await api(`/plano-acao/painel?${qs.toString()}`, { method: 'GET' })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
