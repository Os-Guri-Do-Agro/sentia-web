import { api } from './api'
import { Questionario } from '@/types/models/questionario'

export type PaginatedResponse<T> = {
  success: boolean
  data: {
    itens: T[]
    total: number
    page: number
    pageSize: number
    totalPages: number
  }
}

export async function getQuestionariosPagined(page: number, size: number): Promise<PaginatedResponse<Questionario>> {
  return api(`/questionario/paginado?page=${page}&pageSize=${size}`, {
    method: 'GET',
  })
}

export async function postQuestionario(data: Questionario) {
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
