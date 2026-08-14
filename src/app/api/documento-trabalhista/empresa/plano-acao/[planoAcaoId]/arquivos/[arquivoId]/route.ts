import { proxyJson } from '@/app/api/_helpers/proxyPlanoAcao'
import { NextResponse } from 'next/server'

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ planoAcaoId: string; arquivoId: string }> },
) {
  const { planoAcaoId, arquivoId } = await context.params
  if (!planoAcaoId || !arquivoId) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  }
  return proxyJson(
    `/documento-trabalhista/empresa/plano-acao/${encodeURIComponent(planoAcaoId)}/arquivos/${encodeURIComponent(arquivoId)}`,
    { method: 'DELETE' },
  )
}
