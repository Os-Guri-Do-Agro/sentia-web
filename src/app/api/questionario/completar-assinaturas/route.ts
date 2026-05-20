import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const data = await api('/questionario/completar-assinaturas', {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
