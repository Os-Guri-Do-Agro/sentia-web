import { proxyPainel } from '@/app/api/denuncia/_lib'
import { NextResponse } from 'next/server'

const DATA_RE = /^(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})$/

function periodoInvalido() {
  return NextResponse.json(
    { statusCode: 400, message: 'Período do relatório inválido', error: 'Bad Request' },
    { status: 400 },
  )
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tipo = searchParams.get('tipo')?.trim().toUpperCase()
  const qs = new URLSearchParams()

  if (tipo === 'MENSAL') {
    const ano = Number(searchParams.get('ano'))
    if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) return periodoInvalido()
    qs.set('tipo', 'MENSAL')
    qs.set('ano', String(ano))
    // Sem mes (ou mes=todos) = ano inteiro.
    const mesRaw = searchParams.get('mes')?.trim()
    if (mesRaw && mesRaw !== 'todos') {
      const mes = Number(mesRaw)
      if (!Number.isInteger(mes) || mes < 1 || mes > 12) return periodoInvalido()
      qs.set('mes', String(mes))
    }
  } else if (tipo === 'CUSTOMIZADO') {
    const dataInicio = searchParams.get('dataInicio')?.trim() ?? ''
    const dataFim = searchParams.get('dataFim')?.trim() ?? ''
    if (!DATA_RE.test(dataInicio) || !DATA_RE.test(dataFim)) return periodoInvalido()
    qs.set('tipo', 'CUSTOMIZADO')
    qs.set('dataInicio', dataInicio)
    qs.set('dataFim', dataFim)
  } else {
    return periodoInvalido()
  }

  return proxyPainel(`/denuncia/painel/relatorio?${qs.toString()}`)
}
