import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log(body);
    const data = await api('/auth/validar-codigo-verificacao', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
