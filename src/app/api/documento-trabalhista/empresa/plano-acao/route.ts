import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET() {
  try {
    const data = await api('/documento-trabalhista/empresa/plano-acao', {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
