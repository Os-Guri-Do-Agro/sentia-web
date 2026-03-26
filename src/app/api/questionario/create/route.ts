import { NextResponse } from 'next/server'
import { api } from '@/app/service/api'

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const data = await api('/questionario', {
      method: 'POST',
      body: JSON.stringify(body),
    })

    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}