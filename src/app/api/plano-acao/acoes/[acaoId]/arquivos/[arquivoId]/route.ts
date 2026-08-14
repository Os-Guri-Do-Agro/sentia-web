import { proxyJson } from '@/app/api/_helpers/proxyPlanoAcao'
import { NextResponse } from 'next/server'

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ acaoId: string; arquivoId: string }> },
) {
  const { acaoId, arquivoId } = await context.params
  if (!acaoId || !arquivoId) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  }
  return proxyJson(
    `/plano-acao/acoes/${encodeURIComponent(acaoId)}/arquivos/${encodeURIComponent(arquivoId)}`,
    { method: 'DELETE' },
  )
}
