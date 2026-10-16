import { ID_PAINEL_RE, idPainelInvalido, proxyPainel } from '@/app/api/denuncia/_lib'
import { NextResponse } from 'next/server'

const ETAPAS = new Set(['TRIAGEM', 'INVESTIGACAO', 'DEVOLUTIVA', 'CONCLUSAO'])

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; etapa: string }> },
) {
  const { id, etapa } = await context.params
  const etapaId = etapa.trim().toUpperCase()
  if (!ID_PAINEL_RE.test(id) || !ETAPAS.has(etapaId)) return idPainelInvalido()

  const destino = `/denuncia/painel/${encodeURIComponent(id)}/etapas/${etapaId}`
  const contentType = request.headers.get('content-type') ?? ''

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData()
    return proxyPainel(destino, { method: 'PATCH', body: formData })
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || typeof body.concluir !== 'boolean') {
    return NextResponse.json(
      { statusCode: 400, message: 'Informe se a etapa foi concluída', error: 'Bad Request' },
      { status: 400 },
    )
  }

  return proxyPainel(destino, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}
