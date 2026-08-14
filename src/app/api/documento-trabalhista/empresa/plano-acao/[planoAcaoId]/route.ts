import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(
  _request: Request,
  context: { params: Promise<{ planoAcaoId: string }> },
) {
  try {
    const { planoAcaoId } = await context.params
    if (!planoAcaoId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const data = await api(
      `/documento-trabalhista/empresa/plano-acao/${encodeURIComponent(planoAcaoId)}`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ planoAcaoId: string }> },
) {
  try {
    const { planoAcaoId } = await context.params
    if (!planoAcaoId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const body = await request.json()
    const data = await api(
      `/documento-trabalhista/empresa/plano-acao/${encodeURIComponent(planoAcaoId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(body),
      },
    )
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ planoAcaoId: string }> },
) {
  try {
    const { planoAcaoId } = await context.params
    if (!planoAcaoId) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const data = await api(
      `/documento-trabalhista/empresa/plano-acao/${encodeURIComponent(planoAcaoId)}`,
      { method: 'DELETE' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
