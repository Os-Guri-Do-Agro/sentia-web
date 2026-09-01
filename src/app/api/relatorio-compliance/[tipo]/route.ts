import { NextResponse } from 'next/server'
import {
  isRelatorioComplianceTipo,
  metaRelatorioCompliance,
} from '@/app/(private)/relatorios/constants'
import { api, normalizeApiError } from '@/app/service/api'

/**
 * Proxy por tipo — repassa query string à API externa (ex.: transparencia-salarial?data=).
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ tipo: string }> },
) {
  try {
    const { tipo } = await context.params
    if (!isRelatorioComplianceTipo(tipo)) {
      return NextResponse.json({ error: 'Tipo de relatório inválido' }, { status: 400 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.toString()
    const qs = query ? `?${query}` : ''

    const { apiExternaPath } = metaRelatorioCompliance(tipo)
    const data = await api(`${apiExternaPath}${qs}`, { method: 'GET' })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
