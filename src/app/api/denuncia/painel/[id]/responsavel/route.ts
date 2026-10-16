import { ID_PAINEL_RE, idPainelInvalido, proxyPainel } from '@/app/api/denuncia/_lib'
import { NextResponse } from 'next/server'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  if (!ID_PAINEL_RE.test(id)) return idPainelInvalido()

  const body = (await request.json().catch(() => null)) as { usuarioId?: unknown } | null
  const usuarioId = typeof body?.usuarioId === 'string' ? body.usuarioId.trim() : ''
  if (!usuarioId) {
    return NextResponse.json(
      { statusCode: 400, message: 'Selecione um responsável', error: 'Bad Request' },
      { status: 400 },
    )
  }

  return proxyPainel(`/denuncia/painel/${encodeURIComponent(id)}/responsavel`, {
    method: 'PATCH',
    body: JSON.stringify({ usuarioId }),
  })
}
