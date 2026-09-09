/** Alternativa agregada em `GET /questionario/:id/estatisticas-personalizado`. */
export type EstatisticasPersonalizadoAlternativa = {
  id: string
  descricao: string
  ordem?: number | null
  total: number
  percentual?: number | null
}

/** Pergunta agregada no relatório personalizado. */
export type EstatisticasPersonalizadoPergunta = {
  perguntaId: string
  descricao: string
  tipo: string | null
  ordem?: number | null
  totalRespostas: number
  alternativas: EstatisticasPersonalizadoAlternativa[]
  respostasTexto: string[]
}

/** `data` de `GET /questionario/:id/estatisticas-personalizado`. */
export type EstatisticasPersonalizadoData = {
  questionarioId: string
  titulo: string
  numeroAberturas: number
  totalRespostas: number
  perguntas: EstatisticasPersonalizadoPergunta[]
}

export type EstatisticasPersonalizadoResponse = {
  success?: boolean
  data?: EstatisticasPersonalizadoData
}
