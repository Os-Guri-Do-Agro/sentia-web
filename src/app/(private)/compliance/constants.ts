export type InsightsDreAbaId =
  | 'visao-geral'
  | 'documentos-trabalhistas'
  | 'transparencia-salarial'
  | 'insights-riscos'

export const ABAS_INSIGHTS_DRE: { id: InsightsDreAbaId; label: string }[] = [
  { id: 'visao-geral', label: 'Visão Geral' },
  { id: 'documentos-trabalhistas', label: 'Documentos Trabalhistas' },
  { id: 'transparencia-salarial', label: 'Transparência salarial' },
  { id: 'insights-riscos', label: 'Insights e Riscos' },
]

export const HREF_PLANOS_DOCUMENTOS_TRABALHISTAS =
  '/compliance/documentos-trabalhistas/planos'

export const HREF_PLANOS_TRANSPARENCIA_SALARIAL =
  '/compliance/transparencia-salarial/planos'

export const HREF_PLANOS_INSIGHTS_RISCOS = '/compliance/insights-riscos/planos'

export function insightsDreAbaHref(aba: InsightsDreAbaId): string {
  return `/compliance?aba=${aba}`
}

export const HREF_VISAO_GERAL = insightsDreAbaHref('visao-geral')
export const HREF_DOCUMENTOS_TRABALHISTAS = insightsDreAbaHref('documentos-trabalhistas')
export const HREF_TRANSPARENCIA_SALARIAL = insightsDreAbaHref('transparencia-salarial')
export const HREF_INSIGHTS_RISCOS = insightsDreAbaHref('insights-riscos')

export function isInsightsDreAbaId(valor: string | null | undefined): valor is InsightsDreAbaId {
  return ABAS_INSIGHTS_DRE.some((aba) => aba.id === valor)
}

export const DRE_CORES = {
  heroBg: '#CCCCCC',
  multaNr1Bg: '#FFEDD5',
  multaNr1Text: '#EA580C',
  impactoBg: '#FBDCEA',
  impactoText: '#E21571',
  residual: '#8A2523',
  critico: '#7F1D1D',
  criticoText: '#FFFFFF',
  elevadoBg: '#FCE7F3',
  elevadoText: '#DB2777',
  blindagemBg: '#DCFCE7',
  blindagemText: '#16A34A',
} as const
