import { proxyFormData, proxyJson } from '@/app/api/_helpers/proxyPlanoAcao'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  context: { params: Promise<{ planoAcaoId: string }> },
) {
  const { planoAcaoId } = await context.params
  if (!planoAcaoId) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  return proxyJson(
    `/documento-trabalhista/empresa/plano-acao/${encodeURIComponent(planoAcaoId)}/arquivos`,
    { method: 'GET' },
  )
}

export async function POST(
  request: Request,
  context: { params: Promise<{ planoAcaoId: string }> },
) {
  const { planoAcaoId } = await context.params
  if (!planoAcaoId) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  return proxyFormData(
    `/documento-trabalhista/empresa/plano-acao/${encodeURIComponent(planoAcaoId)}/arquivos`,
    request,
  )
}
