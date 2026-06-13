export type ImpactoFinanceiroEstado =
  | 'ok'
  | 'sem_questionario_finalizado'
  | 'sem_laudo'
  | 'sem_headcount'

export type ImpactoFinanceiroBanner = {
  cnae: string | null
  grauRisco: 1 | 2 | 3 | 4 | null
  totalColaboradores: number | null
  setorDescricao: string | null
  macrosetor?: string | null
}

export type ImpactoFinanceiroComposicaoItem = {
  valor: number
  percentual: number
}

export type ImpactoFinanceiroCustoEvitavel = {
  totalAnual: number
  camadaA: number
  camadaB: number
  composicao: {
    multaNr1: ImpactoFinanceiroComposicaoItem
    impactoTrabalhista: ImpactoFinanceiroComposicaoItem
  }
}

export type ImpactoFinanceiroMarco = {
  id: 'laudo_emitido' | 'comunicacao_registrada' | 'plano_acao_ativo'
  label: string
  atendido: boolean
}

export type ImpactoFinanceiroProtecaoSentia = {
  valor: number
  percentualProtecao: number
  ativa: boolean
  marcos: ImpactoFinanceiroMarco[]
  exposicaoResidual: number
}

export type ImpactoFinanceiroDecomposicaoItem = {
  indicador: string
  volumeAnual: number
  volumeMensal: number
  taxaSetorial: string
  multiplicador: number
  multiplicadorDescricao: string
  valorAnual: number
}

export type ImpactoFinanceiroClassificacao = 'GRAVE' | 'CRÍTICO'

export type ImpactoFinanceiroRiscoCard = {
  secaoId: string
  dimensao: string
  classificacao: ImpactoFinanceiroClassificacao
  valorAnual: number
  correlacao: string
  ghesAfetados: string[] | 'todos'
  detalhePesos: {
    litigios: number
    inss: number
    absenteismo: number
    turnover: number
  }
}

export type ImpactoFinanceiroOndeEstaRisco = {
  cards: ImpactoFinanceiroRiscoCard[]
  exposicaoMapeada?: {
    totalMapeado: number
    exposicaoResidual: number
    naoMapeado: number
  }
}

export type ImpactoFinanceiroOk = {
  estado: 'ok'
  questionarioId: string
  banner: ImpactoFinanceiroBanner
  custoEvitavel: ImpactoFinanceiroCustoEvitavel
  protecaoSentia: ImpactoFinanceiroProtecaoSentia
  decomposicao: ImpactoFinanceiroDecomposicaoItem[]
  ondeEstaRisco: ImpactoFinanceiroOndeEstaRisco | null
  mensagemDimensoes?: string
}

export type ImpactoFinanceiroSemQuestionario = {
  estado: 'sem_questionario_finalizado'
  mensagem: string
  banner: ImpactoFinanceiroBanner
  custoEvitavel: ImpactoFinanceiroCustoEvitavel
  protecaoSentia: ImpactoFinanceiroProtecaoSentia
  decomposicao: ImpactoFinanceiroDecomposicaoItem[]
  ondeEstaRisco: null
  mensagemDimensoes?: string
}

export type ImpactoFinanceiroSemLaudo = {
  estado: 'sem_laudo'
  mensagem: string
  questionarioId: string
  banner: ImpactoFinanceiroBanner
  custoEvitavel: ImpactoFinanceiroCustoEvitavel
  protecaoSentia: ImpactoFinanceiroProtecaoSentia
  decomposicao: ImpactoFinanceiroDecomposicaoItem[]
  ondeEstaRisco: null
  mensagemDimensoes?: string
}

export type ImpactoFinanceiroSemHeadcount = {
  estado: 'sem_headcount'
  mensagem: string
  questionarioId: string
  banner: ImpactoFinanceiroBanner
  custoEvitavel: ImpactoFinanceiroCustoEvitavel
  protecaoSentia: ImpactoFinanceiroProtecaoSentia
  decomposicao: ImpactoFinanceiroDecomposicaoItem[]
  ondeEstaRisco: null
}

export type ImpactoFinanceiroData =
  | ImpactoFinanceiroOk
  | ImpactoFinanceiroSemQuestionario
  | ImpactoFinanceiroSemLaudo
  | ImpactoFinanceiroSemHeadcount
