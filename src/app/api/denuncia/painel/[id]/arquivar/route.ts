import { ID_PAINEL_RE, idPainelInvalido, proxyPainel } from '@/app/api/denuncia/_lib'
import { NextResponse } from 'next/server'

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  if (!ID_PAINEL_RE.test(id)) return idPainelInvalido()

  const body = (await request.json().catch(() => null)) as { justificativa?: unknown } | null
  const justificativa = typeof body?.justificativa === 'string' ? body.justificativa.trim() : ''
  if (!justificativa) {
    return NextResponse.json(
      { statusCode: 400, message: 'Informe a justificativa do arquivamento', error: 'Bad Request' },
      { status: 400 },
    )
  }

  return proxyPainel(`/denuncia/painel/${encodeURIComponent(id)}/arquivar`, {
    method: 'POST',
    body: JSON.stringify({ justificativa: justificativa.slice(0, 1000) }),
  })
}
