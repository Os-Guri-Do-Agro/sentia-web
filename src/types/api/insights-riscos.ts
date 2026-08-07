export type InsightCategoriaCodigo =
  | 'genero'
  | 'orientacaoSexual'
  | 'raca'
  | 'deficiencia'
  | 'faixaEtaria'
  | 'escolaridade'
  | 'deslocamento'
  | 'dependentes'
  | 'faixaSalarial'
  | 'tipoContrato'

export type NivelInsight = 'BAIXO' | 'ELEVADO'
export type FaixaExposicao = 'sem_exposicao' | 'baixa' | 'moderada' | 'critica'
export type NivelAlertaEmocional = 'nenhum' | 'atencao' | 'critico'

export type AlertaRegulatorio =
  | {
      tipo: 'nao_conformidade'
      codigo: 'pcd' | 'relatorioSalarial' | 'cipa'
      titulo: string
      valorAtual: string
      minimoExigido: string
      vagasFalta?: number
      exposicaoEstimada?: string
      descricao: string
      referenciaLegal: string
    }
  | {
      tipo: 'risco_critico'
      codigo: 'pj' | 'deslocamentoExtremo' | 'zonaEmocional'
      titulo: string
      valorAtual: string
      limiarRisco: string
      expostos: number
      passivoPotencial: string
      descricao: string
      referencia: string
    }

export type DistribuicaoOpcao = {
  descricao: string
  total: number
  percentual: number
  destaque: boolean
}

export type DistribuicaoCategoria = {
  codigo: InsightCategoriaCodigo
  nome: string
  opcoes: DistribuicaoOpcao[]
}

export interface InsightsRiscosData {
  questionarioId: string
  empresaId: string | null
  /** Presente quando o escopo operacional é centro de custo. */
  centroCustoId?: string | null
  totalContribuicoes: number
  headcount: number | null
  scoreRisco: {
    score: number
    exposicao: { faixa: FaixaExposicao; label: string }
    contadores: { alertasRegulatorios: number; riscosElevados: number }
    fraseDinamica: string
    detalhamento?: {
      pontosCategorias: number
      pontosAlertas: number
      categorias: Array<{
        codigo: InsightCategoriaCodigo
        nivel: NivelInsight
        pontos: number
      }>
      alertas: Array<{
        tipo: 'nao_conformidade' | 'risco_critico'
        codigo: string
        bonus: number
      }>
    }
  }
  alertasRegulatorios: AlertaRegulatorio[]
  insights: Array<{
    codigo: InsightCategoriaCodigo
    nome: string
    nivel: NivelInsight
    valorDestaque: { percentual: number; descricao: string }
    risco: { nome: string; texto: string }
    geraAlertaRegulatorio: boolean
  }>
  gestaoEmocional: {
    pctCritico: number
    nCritico: number
    nivelAlerta: NivelAlertaEmocional
    distribuicao: Array<{ nivel: string; total: number; percentual: number }>
  } | null
  distribuicao: {
    totalContribuicoes: number
    categorias: DistribuicaoCategoria[]
  }
  diversidadeInclusao: {
    genero: DistribuicaoCategoria
    raca: DistribuicaoCategoria
    pcd: {
      percentualAtual: number
      cotaMinima: number
      percentualCumprimento: number
      vagasFalta: number
    }
  }
}

export interface InsightsRiscosResponse {
  success: true
  data: InsightsRiscosData
}
