import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'

/** Tipos de relatório narrativo do Painel Geral — 1:1 com abas de Compliance. */
export const RELATORIO_COMPLIANCE_TIPOS = [
  'exposicao-financeira',
  'transparencia-salarial',
  'documentos-trabalhistas',
  'insights-riscos',
] as const

export type RelatorioComplianceTipo = (typeof RELATORIO_COMPLIANCE_TIPOS)[number]

export type RelatorioComplianceMeta = {
  tipo: RelatorioComplianceTipo
  /** Nome exibido após “Relatório:” no header. */
  nomeTitulo: string
  /** Título completo no card do Painel Geral. */
  tituloCard: string
  descricaoCard: string
  /** URL da página no app. */
  href: string
  /** Proxy Next → API externa (prompt/lógica distintos por tipo). */
  apiPath: string
  /** Path na API externa. */
  apiExternaPath: string
}

export const RELATORIOS_COMPLIANCE: Record<RelatorioComplianceTipo, RelatorioComplianceMeta> = {
  'exposicao-financeira': {
    tipo: 'exposicao-financeira',
    nomeTitulo: 'Exposição Financeira',
    tituloCard: 'Relatório de Exposição Financeira',
    descricaoCard: 'Riscos mapeados e impacto estimado',
    href: '/relatorios/exposicao-financeira',
    apiPath: '/api/relatorio-compliance/exposicao-financeira',
    apiExternaPath: '/relatorio-compliance/exposicao-financeira',
  },
  'transparencia-salarial': {
    tipo: 'transparencia-salarial',
    nomeTitulo: 'Transparência salarial',
    tituloCard: 'Relatório de Transparência Salarial',
    descricaoCard: 'Conformidade com lei 14.611/2023',
    href: '/relatorios/transparencia-salarial',
    apiPath: '/api/relatorio-compliance/transparencia-salarial',
    apiExternaPath: '/relatorio-compliance/transparencia-salarial',
  },
  'documentos-trabalhistas': {
    tipo: 'documentos-trabalhistas',
    nomeTitulo: 'Documentos Trabalhistas',
    tituloCard: 'Relatório de Documentos Trabalhistas',
    descricaoCard: 'Documentos legais e cobertura',
    href: '/relatorios/documentos-trabalhistas',
    apiPath: '/api/relatorio-compliance/documentos-trabalhistas',
    apiExternaPath: '/relatorio-compliance/documentos-trabalhistas',
  },
  'insights-riscos': {
    tipo: 'insights-riscos',
    nomeTitulo: 'Insights e Riscos',
    tituloCard: 'Relatório de Insights e Riscos',
    descricaoCard: 'Score de risco e alertas regulatórios',
    href: '/relatorios/insights-riscos',
    apiPath: '/api/relatorio-compliance/insights-riscos',
    apiExternaPath: '/relatorio-compliance/insights-riscos',
  },
}

export function isRelatorioComplianceTipo(
  valor: string | null | undefined,
): valor is RelatorioComplianceTipo {
  return RELATORIO_COMPLIANCE_TIPOS.some((tipo) => tipo === valor)
}

export function metaRelatorioCompliance(tipo: RelatorioComplianceTipo): RelatorioComplianceMeta {
  return RELATORIOS_COMPLIANCE[tipo]
}

/** URL do proxy Next para o browser (`nextClient`). */
export function apiPathRelatorioCompliance(tipo: RelatorioComplianceTipo): string {
  const { apiPath } = metaRelatorioCompliance(tipo)
  if (tipo === 'transparencia-salarial') {
    const data = encodeURIComponent(dataEmissaoRelatorioHoje())
    return `${apiPath}?data=${data}`
  }
  return apiPath
}
