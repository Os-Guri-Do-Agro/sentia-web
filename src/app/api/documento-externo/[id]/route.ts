import { proxyJson } from '@/app/api/_helpers/proxyPlanoAcao'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  if (!id) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  return proxyJson(`/documento-externo/${encodeURIComponent(id)}`, { method: 'GET' })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  if (!id) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  return proxyJson(`/documento-externo/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
