import type { PlanoAcaoMeTipo } from '@/types/api/plano-acao-me'
import type { ResponsavelVinculoPlanoAcao } from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

export type PlanoAcaoPainelTipo = PlanoAcaoMeTipo

/** Valores aceitos no query `status` (inclui filtro de null). */
export type PlanoAcaoPainelStatusFiltro =
  | 'EM_CURSO'
  | 'CONCLUIDA'
  | 'ATRASADA'
  | 'NAO_INICIADO'

export type ResumoPlanoAcaoPainel = {
  totalAcoes: number
  acoesConcluidas: number
  acoesSemResponsavel: number
  progressoGeralPercentual: number
}

export type PlanoAcaoPainelItem = {
  id: string
  tipo: PlanoAcaoPainelTipo
  /** Já formatada pela API para a coluna Área. */
  area: string
  descricao: string | null
  prazo: string | null
  status: StatusPlanoAcaoAcao | null
  responsavel: string | null
  responsavelVinculo: ResponsavelVinculoPlanoAcao | null
  /** Presente em NR-1 e Regulatórios; null nos demais. */
  questionarioId: string | null
}

export type PlanoAcaoPainelListResponse = {
  resumo: ResumoPlanoAcaoPainel
  itens: PlanoAcaoPainelItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type PlanoAcaoPainelQuery = {
  page?: number
  pageSize?: number
  descricao?: string
  area?: PlanoAcaoPainelTipo
  responsavelId?: string
  status?: PlanoAcaoPainelStatusFiltro
}
