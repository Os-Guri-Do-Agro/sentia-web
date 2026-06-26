import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()

    const data = await api('/suporte', {
      method: 'POST',
      body: formData,
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
