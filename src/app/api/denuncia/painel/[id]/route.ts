import { ID_PAINEL_RE, idPainelInvalido, proxyPainel } from '@/app/api/denuncia/_lib'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  if (!ID_PAINEL_RE.test(id)) return idPainelInvalido()
  return proxyPainel(`/denuncia/painel/${encodeURIComponent(id)}`)
}
