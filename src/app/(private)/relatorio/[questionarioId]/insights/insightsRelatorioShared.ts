import { formatQuestionarioDataListaPtBR } from '@/app/service/questionarioDataFormat'
import type { SugestaoInsight } from '@/types/api/insights-relatorio'

export const LAUDO_TIPO_ROTULO = 'Laudo técnico'
export const SUGESTAO_PREVIEW_MAX_CHARS = 200
export const SUGESTAO_PREVIEW_MAX_LINHAS = 6
export const META_REFERENCIA_PGR = 'PGR-NR1 / Portaria MTE 1.419/2024'
export const NOTA_CABECALHO_TITULO = 'Nota sobre grupos com menos de 5 respondentes:'
export const NOTA_CABECALHO =
  'Os dados do Grupo Homogêneo de Exposição (GHE) que contenham 5 ou menos pessoas são agregados em outros GHEs para fins de análise, conforme critério de confidencialidade estatística do COPSOQ.'

export function extrairData<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export function iniciaisNome(nome?: string | null): string {
  if (!nome?.trim()) return ''
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return ''
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}

export function formatarDataCabecalho(valor?: string | Date | null): string {
  if (!valor) return '—'
  if (typeof valor === 'string') {
    return formatQuestionarioDataListaPtBR(valor)
  }
  const date = new Date(valor)
  if (Number.isNaN(date.getTime())) return '—'
  return date
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase()
}

export function duracaoTextoColeta(dataInicio?: string | Date | null, dataFim?: string | Date | null): string {
  if (!dataInicio || !dataFim) return '—'
  const a = new Date(dataInicio)
  const b = new Date(dataFim)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return '—'
  const dias = Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000))
  if (dias === 0) return 'Menos de 1 dia'
  if (dias === 1) return '1 dia corrido'
  return `${dias} dias corridos`
}

export function textoDaSugestao(s: SugestaoInsight | string): string {
  if (typeof s === 'string') return s.trim()
  if (s && typeof s === 'object' && typeof s.valor === 'string') return s.valor.trim()
  return ''
}

export function previewSugestao(textoCompleto: string): { preview: string; expandir: boolean } {
  const linhas = textoCompleto.split(/\r?\n/)
  const muitoLongo =
    textoCompleto.length > SUGESTAO_PREVIEW_MAX_CHARS || linhas.length > SUGESTAO_PREVIEW_MAX_LINHAS
  if (!muitoLongo) {
    return { preview: textoCompleto, expandir: false }
  }
  let preview: string
  if (textoCompleto.length > SUGESTAO_PREVIEW_MAX_CHARS) {
    const corte = textoCompleto.slice(0, SUGESTAO_PREVIEW_MAX_CHARS).trimEnd()
    preview = `${corte.endsWith('…') ? corte.slice(0, -1) : corte}…`
  } else {
    preview = `${linhas.slice(0, SUGESTAO_PREVIEW_MAX_LINHAS).join('\n').trimEnd()}…`
  }
  return { preview, expandir: true }
}
