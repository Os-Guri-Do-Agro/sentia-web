import { ID_PAINEL_RE, idPainelInvalido, proxyPainel } from '@/app/api/denuncia/_lib'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string; arquivoId: string }> },
) {
  const { id, arquivoId } = await context.params
  if (!ID_PAINEL_RE.test(id) || !ID_PAINEL_RE.test(arquivoId)) return idPainelInvalido()
  return proxyPainel(
    `/denuncia/painel/${encodeURIComponent(id)}/arquivos/evidencia/${encodeURIComponent(arquivoId)}`,
  )
}
