import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const codigo = searchParams.get('codigo')?.trim() ?? ''
    const descricao = searchParams.get('descricao')?.trim() ?? ''

    if (!codigo && !descricao) {
      return NextResponse.json(
        { message: 'Informe codigo ou descricao para buscar CNAE.' },
        { status: 400 },
      )
    }

    const qs = new URLSearchParams()
    if (codigo) qs.set('codigo', codigo)
    if (descricao) qs.set('descricao', descricao)

    const data = await api(`/cnae-setor-sentia?${qs.toString()}`, {
      method: 'GET',
    })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
