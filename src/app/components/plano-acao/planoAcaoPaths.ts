import type { PlanoAcaoMeTipo } from '@/types/api/plano-acao-me'

export type PlanoAcaoContexto =
  | 'relatorio'
  | 'documentos-trabalhistas'
  | 'transparencia-salarial'
  | 'insights-riscos'

export function contextoPlanoAcaoMe(tipo: PlanoAcaoMeTipo): PlanoAcaoContexto {
  if (tipo === 'NR1') return 'relatorio'
  if (tipo === 'DOC_TRABALHISTA') return 'documentos-trabalhistas'
  if (tipo === 'TRANSPARENCIA_SALARIAL') return 'transparencia-salarial'
  return 'insights-riscos'
}

export function hrefPaginaAcaoMe(item: {
  id: string
  tipo: PlanoAcaoMeTipo
  questionarioId?: string | null
}): string | null {
  if (item.tipo === 'NR1') {
    return item.questionarioId ? hrefPaginaAcaoRelatorio(item.questionarioId, item.id) : null
  }
  if (item.tipo === 'DOC_TRABALHISTA') return hrefPaginaAcaoDocumentosTrabalhistas(item.id)
  if (item.tipo === 'TRANSPARENCIA_SALARIAL') return hrefPaginaAcaoTransparenciaSalarial(item.id)
  return hrefPaginaAcaoInsightsRiscos(item.id)
}

export function hrefPaginaAcaoRelatorio(questionarioId: string, acaoId: string): string {
  return `/relatorio/${encodeURIComponent(questionarioId)}/planos/${encodeURIComponent(acaoId)}`
}

export function hrefPaginaAcaoDocumentosTrabalhistas(planoAcaoId: string): string {
  return `/compliance/documentos-trabalhistas/planos/${encodeURIComponent(planoAcaoId)}`
}

export function hrefPaginaAcaoTransparenciaSalarial(planoAcaoId: string): string {
  return `/compliance/transparencia-salarial/planos/${encodeURIComponent(planoAcaoId)}`
}

export function hrefPaginaAcaoInsightsRiscos(planoAcaoId: string): string {
  return `/compliance/insights-riscos/planos/${encodeURIComponent(planoAcaoId)}`
}

export function urlArquivosPlanoAcao(contexto: PlanoAcaoContexto, acaoId: string): string {
  const id = encodeURIComponent(acaoId)
  if (contexto === 'relatorio') return `/api/plano-acao/acoes/${id}/arquivos`
  if (contexto === 'documentos-trabalhistas') {
    return `/api/documento-trabalhista/empresa/plano-acao/${id}/arquivos`
  }
  if (contexto === 'transparencia-salarial') {
    return `/api/relatorio-semestral/empresa/plano-acao/${id}/arquivos`
  }
  return `/api/questionario/insights-riscos/plano-acao/${id}/arquivos`
}

const RELATORIO_DETALHE =
  /^\/relatorio\/([^/]+)\/planos\/([^/]+)\/?$/
const COMPLIANCE_DETALHE =
  /^\/compliance\/(documentos-trabalhistas|transparencia-salarial|insights-riscos)\/planos\/([^/]+)\/?$/

export function isPlanoAcaoDetalhePath(pathname: string | null): boolean {
  if (!pathname) return false
  return RELATORIO_DETALHE.test(pathname) || COMPLIANCE_DETALHE.test(pathname)
}

export function voltarHrefPlanoAcaoDetalhe(pathname: string | null): string {
  if (!pathname) return '/home'
  const relatorio = RELATORIO_DETALHE.exec(pathname)
  if (relatorio?.[1]) {
    return `/relatorio/${relatorio[1]}/planos`
  }
  const compliance = COMPLIANCE_DETALHE.exec(pathname)
  if (compliance?.[1]) {
    return `/compliance/${compliance[1]}/planos`
  }
  return '/home'
}
