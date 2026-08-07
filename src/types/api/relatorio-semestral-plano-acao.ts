import type { OrigemPlanoAcaoAcao } from '@/types/models/origem-plano-acao-acao'
import type { ResponsavelVinculoPlanoAcao } from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

export type EtapaPlanoAcaoRelatorioSemestral = 'QUESTIONARIO' | 'PDF' | 'PUBLICACAO'

export type PlanoAcaoRelatorioSemestral = {
  id: string
  empresaId?: string
  centroCustoId?: string
  relatorioSemestralId: string
  etapa: EtapaPlanoAcaoRelatorioSemestral
  descricao: string
  origem: OrigemPlanoAcaoAcao
  responsavel: string | null
  prazo: string | null
  status: StatusPlanoAcaoAcao | null
  usuarioEmpresaId: string | null
  usuarioCentroCustoId: string | null
  responsavelVinculo: ResponsavelVinculoPlanoAcao | null
  createdAt: string
  updatedAt: string | null
  createdBy: string | null
  updatedBy: string | null
}

export type ResumoPlanoAcaoRelatorioSemestral = {
  totalAcoes: number
  acoesEmCurso: number
  acoesConcluidas: number
  acoesAtrasadas: number
  progressoGeralPercentual: number
}

export type PlanoAcaoRelatorioSemestralListResponse = {
  empresaId?: string
  centroCustoId?: string
  relatorioSemestralId: string
  planos: PlanoAcaoRelatorioSemestral[]
  resumo: ResumoPlanoAcaoRelatorioSemestral
}

export type PlanoAcaoRelatorioSemestralPatchBody = {
  responsavel?: string | null
  prazo?: string | null
  status?: StatusPlanoAcaoAcao | null
  usuarioEmpresaId?: string | null
  usuarioCentroCustoId?: string | null
}
