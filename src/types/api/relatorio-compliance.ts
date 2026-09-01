/**
 * Relatório narrativo gerado pela API (prompts distintos por tipo).
 * GET /relatorio-compliance/{tipo}
 */
export type RelatorioComplianceSecao = {
  titulo: string
  /** Texto introdutório opcional (antes da lista). */
  intro?: string | null
  itens: string[]
}

export type RelatorioComplianceData = {
  secoes: RelatorioComplianceSecao[]
  /** Nota de rodapé (ex.: perfil setorial / CNAE). */
  rodape?: string | null
}
