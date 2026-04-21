import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(_request: Request, context: { params: Promise<{ email: string }> }) {
  try {

    const { email } = await context.params

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const data = await api(`/auth/buscar-codigo-existente?email=${email}`, {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
