import type { OrigemPlanoAcaoAcao } from '@/types/models/origem-plano-acao-acao'
import type {
  ResponsavelVinculoPlanoAcao,
} from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

export type PlanoAcaoInsightsRiscos = {
  id: string
  questionarioId: string
  codigo: string
  descricao: string
  origem: OrigemPlanoAcaoAcao
  responsavel: string | null
  prazo: string | null
  status: StatusPlanoAcaoAcao | null
  ativo: boolean
  usuarioEmpresaId: string | null
  usuarioCentroCustoId: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: string | null
  updatedBy: string | null
  responsavelVinculo: ResponsavelVinculoPlanoAcao | null
}

export type ResumoPlanoAcaoInsightsRiscos = {
  totalAcoes: number
  acoesEmCurso: number
  acoesConcluidas: number
  acoesAtrasadas: number
  progressoGeralPercentual: number
}

export type PlanoAcaoInsightsRiscosListResponse = {
  questionarioId: string
  planos: PlanoAcaoInsightsRiscos[]
  resumo: ResumoPlanoAcaoInsightsRiscos
}

export type PlanoAcaoInsightsRiscosPatchBody = {
  responsavel?: string | null
  prazo?: string | null
  status?: StatusPlanoAcaoAcao | null
  usuarioEmpresaId?: string | null
  usuarioCentroCustoId?: string | null
  ativo?: boolean
}

export type ApiSuccess<T> = {
  success: true
  data: T
}
