import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { feature?: string }
    const feature = typeof body.feature === 'string' ? body.feature.trim() : ''
    if (!feature) {
      return NextResponse.json({ message: 'feature é obrigatório' }, { status: 400 })
    }

    const data = await api('/uso-plataforma/eventos', {
      method: 'POST',
      body: JSON.stringify({ feature }),
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
