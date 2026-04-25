import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function PUT(request: Request) {
  try {
    const url = new URL(request.url)
    const userId = url.searchParams.get('id')?.trim()

    if (!userId) {
      return NextResponse.json({ message: 'id é obrigatório' }, { status: 400 })
    }

    const data = await api(`/usuario/reativar?id=${encodeURIComponent(userId)}`, {
      method: 'PUT',
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
