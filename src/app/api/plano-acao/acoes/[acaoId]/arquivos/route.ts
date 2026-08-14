import { proxyFormData, proxyJson } from '@/app/api/_helpers/proxyPlanoAcao'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  context: { params: Promise<{ acaoId: string }> },
) {
  const { acaoId } = await context.params
  if (!acaoId) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  return proxyJson(`/plano-acao/acoes/${encodeURIComponent(acaoId)}/arquivos`, {
    method: 'GET',
  })
}

export async function POST(
  request: Request,
  context: { params: Promise<{ acaoId: string }> },
) {
  const { acaoId } = await context.params
  if (!acaoId) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  return proxyFormData(
    `/plano-acao/acoes/${encodeURIComponent(acaoId)}/arquivos`,
    request,
  )
}
