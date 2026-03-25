import { NextResponse } from 'next/server'
import { api } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1)
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get('pageSize') ?? '10', 10) || 10),
    )

    const data = await api(
      `/secao/paginado?page=${page}&pageSize=${pageSize}`,
      { method: 'GET' },
    )
    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
