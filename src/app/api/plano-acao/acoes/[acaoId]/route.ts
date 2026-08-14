import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(
  _request: Request,
  context: { params: Promise<{ acaoId: string }> },
) {
  try {
    const { acaoId } = await context.params
    if (!acaoId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }
    const data = await api(`/plano-acao/acoes/${encodeURIComponent(acaoId)}`, {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ acaoId: string }> },
) {
  try {
    const { acaoId } = await context.params
    if (!acaoId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }
    const body = await request.json()
    const data = await api(`/plano-acao/acoes/${encodeURIComponent(acaoId)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ acaoId: string }> },
) {
  try {
    const { acaoId } = await context.params
    if (!acaoId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }
    const data = await api(`/plano-acao/acoes/${encodeURIComponent(acaoId)}`, {
      method: 'DELETE',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
