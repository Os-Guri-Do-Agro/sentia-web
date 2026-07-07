import { formatQuestionarioDataListaPtBR } from '@/app/service/questionarioDataFormat'

/**
 * Formata uma data para exibição em cabeçalhos (ex.: "07 JUL 2026").
 * Aceita string (formato da API de questionário) ou `Date`.
 */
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
