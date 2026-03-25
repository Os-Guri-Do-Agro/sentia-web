import { api } from './api'

export type QuestionarioItem = {
  id: string
  titulo: string
  descricao: string
  empresaId: string | null
  centroCustoId: string | null
  dataInicio: string | null
  dataFim: string | null
  status: string
  ativo: boolean
  createdAt: string
  updatedAt: string
  createdBy: string | null
  updatedBy: string | null
}

export type PaginatedResponse = {
  success: boolean
  data: {
    itens: QuestionarioItem[]
    total: number
    page: number
    pageSize: number
    totalPages: number
  }
}

export type PostQuestionarioPayload = {
  titulo: string
  descricao: string
  dataInicio: string
  dataFim: string
  status: string
  ativo: boolean
  empresaId: string
  centroCustoId: string
}

export async function getQuestionariosPagined(page: number, size: number): Promise<PaginatedResponse> {
  return api(`questionario/paginado?page=${page}&size=${size}`, {
    method: 'GET',
  })
}

export async function postQuestionario(data: PostQuestionarioPayload) {
  return api('/questionario', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function deleteQuestionario(id: string) {
  return api(`/questionario/${id}`, {
    method: 'DELETE',
  })
}
