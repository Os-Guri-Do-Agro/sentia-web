import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'
import { isTipoQuestionario } from '@/app/service/questionarioTipo'

export async function GET(
  _request: Request,
  context: { params: Promise<{ tipo: string }> },
) {
  try {
    const { tipo: tipoRaw } = await context.params
    const tipo = tipoRaw?.trim().toUpperCase() ?? ''

    if (!isTipoQuestionario(tipo)) {
      return NextResponse.json({ error: 'Tipo de questionário inválido' }, { status: 400 })
    }

    const data = await api(`/questionario/modelo/${encodeURIComponent(tipo)}`, {
      method: 'GET',
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
