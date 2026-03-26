import { NextResponse } from 'next/server'
import { api } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page') ?? '1'))
    const size = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') ?? '10')))

    const data = await api(
      `/questionario/paginado?page=${page}&pageSize=${size}`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
