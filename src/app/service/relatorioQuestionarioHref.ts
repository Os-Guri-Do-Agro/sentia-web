import type { TipoQuestionario } from '@/types/models/questionario'

/** Tipos que usam `GET .../estatisticas-personalizado` e a página `/relatorio/:id/personalizado`. */
export const TIPOS_RELATORIO_ESTATISTICAS_PERSONALIZADO: ReadonlySet<string> =
  new Set(['PERSONALIZADO', 'PESQUISA_CLIMA', 'PESQUISA_PULSO', 'ENPS'])

export function usaRelatorioEstatisticasPersonalizado(
  tipo: string | TipoQuestionario | null | undefined,
): boolean {
  return TIPOS_RELATORIO_ESTATISTICAS_PERSONALIZADO.has(
    String(tipo ?? '')
      .trim()
      .toUpperCase(),
  )
}

export function hrefRelatorioQuestionario(
  questionarioId: string,
  tipo: string | TipoQuestionario | null | undefined,
): string {
  const id = encodeURIComponent(questionarioId)
  if (usaRelatorioEstatisticasPersonalizado(tipo)) {
    return `/relatorio/${id}/personalizado`
  }
  return `/relatorio/${id}`
}
