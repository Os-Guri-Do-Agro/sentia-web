import type { ResponsavelVinculoPlanoAcao } from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

/** Discriminador da origem — usar para rotas de mutação; não exibir na UI. */
export type PlanoAcaoMeTipo =
  | 'NR1'
  | 'DOC_TRABALHISTA'
  | 'REGULATORIOS'
  | 'TRANSPARENCIA_SALARIAL'

export type ResumoPlanoAcaoMe = {
  totalAcoes: number
  acoesEmCurso: number
  acoesConcluidas: number
  acoesAtrasadas: number
  progressoGeralPercentual: number
}

export type PlanoAcaoMeItem = {
  id: string
  tipo: PlanoAcaoMeTipo
  /** Já formatada pela API para a coluna Área. */
  area: string
  descricao: string | null
  prazo: string | null
  status: StatusPlanoAcaoAcao | null
  responsavel: string | null
  responsavelVinculo: ResponsavelVinculoPlanoAcao | null
  /** Presente em NR-1; necessário para abrir a página da ação. */
  questionarioId?: string | null
}

export type PlanoAcaoMeListResponse = {
  resumo: ResumoPlanoAcaoMe
  itens: PlanoAcaoMeItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
