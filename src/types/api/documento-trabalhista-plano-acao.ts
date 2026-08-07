import type { OrigemPlanoAcaoAcao } from '@/types/models/origem-plano-acao-acao'
import type { ResponsavelVinculoPlanoAcao } from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

export type PlanoAcaoDocumentoTrabalhista = {
  id: string
  empresaId?: string
  centroCustoId?: string
  documentoTrabalhistaId: string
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

export type ResumoPlanoAcaoDocumentoTrabalhista = {
  totalAcoes: number
  acoesEmCurso: number
  acoesConcluidas: number
  acoesAtrasadas: number
  progressoGeralPercentual: number
}

export type PlanoAcaoDocumentosTrabalhistasResponse = {
  empresaId?: string
  centroCustoId?: string
  planos: PlanoAcaoDocumentoTrabalhista[]
  resumo: ResumoPlanoAcaoDocumentoTrabalhista
}

export type PlanoAcaoDocumentoTrabalhistaPatchBody = {
  responsavel?: string | null
  prazo?: string | null
  status?: StatusPlanoAcaoAcao | null
  usuarioEmpresaId?: string | null
  usuarioCentroCustoId?: string | null
}
