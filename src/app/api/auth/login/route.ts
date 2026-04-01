import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const senha = typeof body.senha === 'string' ? body.senha : ''

    if (!email || !senha) {
      return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 })
    }

    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
