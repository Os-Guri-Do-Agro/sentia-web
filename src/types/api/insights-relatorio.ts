export type OutroInsightOpcao = {
  descricao?: string
  total?: number
  percentual?: number
}

export type OutroInsight = {
  perguntaId?: string
  descricao?: string
  totalRespostas?: number
  opcoes?: OutroInsightOpcao[]
}

/** Alternativas da pergunta `sentimentoHoje` (mesma ordem do questionário). */
export type SentimentoHojeTipo = 'Muito mal' | 'Mal' | 'Médio' | 'Bem' | 'Muito bem'

export type SentimentoDistribuicao = {
  tipo?: SentimentoHojeTipo | string
  total?: number
  percentual?: number
}

export type SentimentoHoje = {
  perguntaId?: string
  descricao?: string
  totalRespostas?: number
  distribuicao?: SentimentoDistribuicao[]
}

export type ExposicaoAoRisco = {
  autuacaoMinima?: number
  autuacaoMaxima?: number
  autuacaoMedia?: number
  totalColaboradores?: number
  exposicaoPotencialMedioPerdaAno?: number
  exposicaoPotencialMedioPerdaAnoFormatado?: string
}

export type SugestaoInsight = {
  valor?: string
}

export type InsightsRelatorioData = {
  questionarioId: string
  outrosInsights?: OutroInsight[]
  sentimentoHoje?: SentimentoHoje
  exposicaoAoRisco?: ExposicaoAoRisco
  sugestoes?: SugestaoInsight[]
}
