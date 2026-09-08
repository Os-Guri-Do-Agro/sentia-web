import type { TipoQuestionario } from '@/types/models/questionario'

/** Body de alternativa no create/patch de questionário personalizado. */
export type QuestionarioPersonalizadoAlternativaBody = {
  descricao: string
  score?: number | null
  ordem?: number | null
}

/** Body de pergunta no create/patch de questionário personalizado. */
export type QuestionarioPersonalizadoPerguntaBody = {
  descricao: string
  ordem?: number | null
  tipo?: string | null
  subTitulo?: string | null
  colWidth?: number | null
  maxLength?: number | null
  /** Se a pergunta exige resposta ao enviar. Default na API costuma ser `true`. */
  obrigatorio?: boolean
  alternativas?: QuestionarioPersonalizadoAlternativaBody[]
}

/** Body de `POST /questionario/personalizado`. */
export type CreateQuestionarioPersonalizadoBody = {
  titulo: string
  status: string
  ativo: boolean
  ehModelo?: boolean
  descricao?: string | null
  dataInicio?: string | null
  dataFim?: string | null
  maximoEnvios?: number | null
  perguntas?: QuestionarioPersonalizadoPerguntaBody[]
}

/** Body de `PATCH /questionario/personalizado/:id` (campos parciais). */
export type PatchQuestionarioPersonalizadoBody = Partial<
  Omit<CreateQuestionarioPersonalizadoBody, 'ehModelo'>
> & {
  /** Enviar `false` resulta em 400 — esta rota não desmarca modelo. */
  ehModelo?: true
}

/** Body de `POST /questionario/personalizado/publicar` (API clona o modelo). */
export type PublicarQuestionarioPersonalizadoBody = {
  modeloId: string
  titulo: string
  dataInicio: string
  dataFim: string
}

export type QuestionarioPersonalizadoPaginadoData = {
  itens: Array<{
    id: string
    titulo: string
    tipo?: TipoQuestionario
    ehModelo?: boolean
    status?: string
    ativo?: boolean
    dataInicio?: string | Date | null
    dataFim?: string | Date | null
    createdAt?: string | Date
    createdBy?: string | null
    perguntas?: unknown
  }>
  total: number
  page: number
  pageSize: number
  totalPages: number
}
