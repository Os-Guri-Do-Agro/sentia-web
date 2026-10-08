import { NextResponse } from 'next/server'
import { api, normalizeApiError } from '@/app/service/api'

type OpcaoBody = {
  nome?: unknown
  ordem?: unknown
}

type CriarPersonalizadoBody = {
  nome?: unknown
  opcoes?: unknown
}

function ordemValida(value: unknown): number | undefined {
  if (value == null || value === '') return undefined
  const ordem = typeof value === 'number' ? value : Number(value)
  if (!Number.isInteger(ordem) || ordem < 1) return Number.NaN
  return ordem
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CriarPersonalizadoBody
    const nome = typeof body.nome === 'string' ? body.nome.trim() : ''

    if (!nome || nome.length > 200) {
      return NextResponse.json(
        { error: 'Informe o nome do modelo com até 200 caracteres.' },
        { status: 400 },
      )
    }
    if (!Array.isArray(body.opcoes) || body.opcoes.length === 0) {
      return NextResponse.json({ error: 'Informe ao menos uma opção.' }, { status: 400 })
    }

    const opcoes: Array<{ nome: string; ordem: number }> = []
    for (const item of body.opcoes as OpcaoBody[]) {
      const nomeOpcao = typeof item.nome === 'string' ? item.nome.trim() : ''
      if (!nomeOpcao || nomeOpcao.length > 200) {
        return NextResponse.json(
          { error: 'Cada departamento deve ter um nome de até 200 caracteres.' },
          { status: 400 },
        )
      }
      const ordem = ordemValida(item.ordem)
      if (Number.isNaN(ordem)) {
        return NextResponse.json({ error: 'A ordem da opção é inválida.' }, { status: 400 })
      }
      opcoes.push({ nome: nomeOpcao, ordem: ordem ?? opcoes.length + 1 })
    }

    const data = await api('/template-departamento/personalizado', {
      method: 'POST',
      body: JSON.stringify({ nome, opcoes }),
    })

    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(body, { status })
  }
}
