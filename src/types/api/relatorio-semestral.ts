import type {
  PlanoAcaoRelatorioSemestral,
  ResumoPlanoAcaoRelatorioSemestral,
} from '@/types/api/relatorio-semestral-plano-acao'

export type RelatorioSemestre = 'PRIMEIRO' | 'SEGUNDO'

export type RelatorioSemestralStatus = 'PENDENTE' | 'PUBLICADO'

export type FaixaCargoApi = 'DIRETORIA' | 'GESTAO' | 'ANALISTA' | 'OPERACIONAL'

export type RelatorioSemestralCicloAtual = {
  id: string | null
  ano: number
  semestre: RelatorioSemestre
  titulo: string
  mesReferenciaLabel: string
  etapaQuestionarioPreenchido: boolean
  etapaPdfBaixado: boolean
  etapaRelatorioPublicado: boolean
  status: RelatorioSemestralStatus
  cicloConcluido: boolean
  proximoRelatorioLabel: string | null
  /** 3 ações do ciclo; a API cria se ainda não existirem. */
  planosAcao?: PlanoAcaoRelatorioSemestral[]
  resumoPlanosAcao?: ResumoPlanoAcaoRelatorioSemestral
}

export type RelatorioSemestralIndicadores = {
  gapSalarialGeneroPercentual: number | null
  mulheresLiderancaPercentual: number | null
  gapSalarialRacaPercentual: number | null
}

export type RelatorioSemestralGapRaca = {
  salarioMedioBrancos: number | null
  salarioMedioNaoBrancos: number | null
  gapSalarialRacaPercentual: number | null
}

export type RelatorioSemestralFaixaCargo = {
  id?: string
  faixa: FaixaCargoApi
  ordem?: number
  salarioMedioHomens: number | null
  salarioMedioMulheres: number | null
  quantidadeHomens: number | null
  quantidadeMulheres: number | null
  gapSalarial: number | null
}

export type RelatorioSemestralHistoricoItem = {
  id: string
  ano: number
  semestre: RelatorioSemestre
  periodoLabel: string
  gapSalarialGeneroPercentual: number | null
  mulheresLiderancaPercentual: number | null
  gapSalarialRacaPercentual: number | null
  status: RelatorioSemestralStatus
}

export type RelatorioSemestralPainel = {
  empresaId?: string
  centroCustoId?: string
  cicloAtual: RelatorioSemestralCicloAtual
  indicadores: RelatorioSemestralIndicadores | null
  gapSalarialPorRaca: RelatorioSemestralGapRaca | null
  salarioPorFaixaCargo: RelatorioSemestralFaixaCargo[]
  historico: RelatorioSemestralHistoricoItem[]
}

export type RelatorioSemestralFaixaCargoInput = {
  faixa: FaixaCargoApi
  salarioMedioHomens?: number
  salarioMedioMulheres?: number
  quantidadeHomens?: number
  quantidadeMulheres?: number
  gapSalarial?: number
}

export type RelatorioSemestralSalvarBody = {
  ano?: number
  semestre?: RelatorioSemestre
  etapaQuestionarioPreenchido?: boolean
  etapaPdfBaixado?: boolean
  etapaRelatorioPublicado?: boolean
  gapSalarialGeneroPercentual?: number
  mulheresLiderancaPercentual?: number
  gapSalarialRacaPercentual?: number
  salarioMedioBrancos?: number
  salarioMedioNaoBrancos?: number
  faixasCargo?: RelatorioSemestralFaixaCargoInput[]
}
