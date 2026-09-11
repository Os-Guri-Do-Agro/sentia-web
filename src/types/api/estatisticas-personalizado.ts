/** Alternativa agregada em `GET /questionario/:id/estatisticas-personalizado`. */
export type EstatisticasPersonalizadoAlternativa = {
  id: string
  descricao: string
  ordem?: number | null
  total: number
  percentual?: number | null
}

/** Pergunta agregada no relatório personalizado / Clima / Pulso / eNPS. */
export type EstatisticasPersonalizadoPergunta = {
  perguntaId: string
  descricao: string
  tipo: string | null
  ordem?: number | null
  totalRespostas: number
  alternativas: EstatisticasPersonalizadoAlternativa[]
  respostasTexto: string[]
  /** Agrupamento opcional (quando a API não envia `secaos`). */
  secaoId?: string | null
  secaoNome?: string | null
  secaoDescricao?: string | null
  secaoOrdem?: number | null
  /** Alguns payloads aninham a seção na pergunta. */
  secao?: {
    id?: string | null
    nome?: string | null
    descricao?: string | null
    ordem?: number | null
  } | null
}

/** Seção agregada (quando a API envia hierarquia). */
export type EstatisticasPersonalizadoSecao = {
  id: string
  nome?: string | null
  descricao?: string | null
  ordem?: number | null
  totalRespostas?: number | null
  perguntas: EstatisticasPersonalizadoPergunta[]
}

/** `data` de `GET /questionario/:id/estatisticas-personalizado`. */
export type EstatisticasPersonalizadoData = {
  questionarioId: string
  titulo: string
  /** PERSONALIZADO | PESQUISA_CLIMA | PESQUISA_PULSO | ENPS */
  tipo?: string | null
  numeroAberturas: number
  totalRespostas: number
  perguntas: EstatisticasPersonalizadoPergunta[]
  /** Preferencial: `secaos`. Aceito também `secoes` (alias). */
  secaos?: EstatisticasPersonalizadoSecao[] | null
  secoes?: EstatisticasPersonalizadoSecao[] | null
}

export type EstatisticasPersonalizadoResponse = {
  success?: boolean
  data?: EstatisticasPersonalizadoData
}
