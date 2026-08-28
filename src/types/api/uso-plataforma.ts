/** Features registradas pelo front (ver docs/uso-plataforma.md). */
export type UsoPlataformaFeatureFront =
  | 'PAINEL_GERAL_CONTROLE'
  | 'MEUS_PLANOS_ACAO'
  | 'RELATORIOS'
  | 'EXPOSICAO'
  | 'DOCS_EXTERNOS'
  | 'GUIAS_PRODUTO'
  | 'CONFIGURACOES'
  | 'SUPORTE'
  | 'DOC_TRABALHISTAS'
  | 'TRANSP_SALARIAL'
  | 'INSIGHTS_RISCOS'
  | 'CTA_NOVO_QUESTIONARIO'
  | 'CTA_ANEXAR_DOCUMENTOS'

export type UsoPlataformaEventoBody = {
  feature: UsoPlataformaFeatureFront
}
