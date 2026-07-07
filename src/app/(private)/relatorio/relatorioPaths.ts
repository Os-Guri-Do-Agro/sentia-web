
import { sanitizarNomeArquivoPdf } from '@/app/service/pdfExport'

export type RelatorioAbaId = 'laudo' | 'planos' | 'insights'

export const RELATORIO_ABA_LABEL: Record<RelatorioAbaId, string> = {
  laudo: 'Laudo NR-1',
  planos: 'Planos de ação',
  insights: 'Insights Relatório',
}

/** Nome sugerido do PDF: `{Aba} - {título do questionário}`. */
export function nomeArquivoPdfRelatorio(
  aba: RelatorioAbaId,
  tituloQuestionario?: string | null,
  fallbackId?: string,
): string {
  const labelAba = RELATORIO_ABA_LABEL[aba]
  const sufixo = tituloQuestionario?.trim() || fallbackId?.trim()
  const nome = sufixo ? `${labelAba} - ${sufixo}` : labelAba
  return sanitizarNomeArquivoPdf(nome)
}

export function questionarioIdFromRelatorioPath(pathname: string | null): string | null {
  if (!pathname) return null
  const match = /^\/relatorio\/([^/]+)/.exec(pathname)
  const segment = match?.[1]
  if (!segment) return null
  return segment
}

export function relatorioAbaHref(questionarioId: string, aba: RelatorioAbaId): string {
  const base = `/relatorio/${encodeURIComponent(questionarioId)}`
  if (aba === 'laudo') return base
  if (aba === 'planos') return `${base}/planos`
  return `${base}/insights`
}

export function relatorioAbaAtivaFromPath(pathname: string | null): RelatorioAbaId {
  if (!pathname) return 'laudo'
  if (pathname.includes('/planos')) return 'planos'
  if (pathname.includes('/insights')) return 'insights'
  return 'laudo'
}
