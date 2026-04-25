import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function PUT(request: Request) {
  try {
    const url = new URL(request.url)
    const motivoId = url.searchParams.get('motivoInativacaoId')?.trim()

    if (!motivoId) {
      return NextResponse.json({ message: 'id do motivo é obrigatório' }, { status: 400 })
    }

    const data = await api(`/usuario/inativar?motivoInativacaoId=${encodeURIComponent(motivoId)}`, {
      method: 'PUT',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
