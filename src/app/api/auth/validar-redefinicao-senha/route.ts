import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')?.trim() ?? ''

    if (!token) {
      return NextResponse.json({ message: 'Token é obrigatório.' }, { status: 400 })
    }

    const data = await api(`/auth/validar-redefinicao-senha?token=${encodeURIComponent(token)}`, {
      method: 'GET',
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
