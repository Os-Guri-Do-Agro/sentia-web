import type { PlanoAcaoDocumentoTrabalhista } from '@/types/api/documento-trabalhista-plano-acao'

export type PrioridadeDocumentoTrabalhista = 'ALTA' | 'MEDIA'

export interface DocumentoTrabalhistaItem {
  id: string
  titulo: string
  subtitulo: string
  descricao: string
  prioridade: PrioridadeDocumentoTrabalhista
  ordem: number
  possui: boolean
  /** Sempre presente no GET; a API cria o plano se ainda não existir. */
  planoAcao: PlanoAcaoDocumentoTrabalhista
}

export interface CategoriaDocumentoTrabalhista {
  id: string
  nome: string
  ordem: number
  documentos: DocumentoTrabalhistaItem[]
}

export interface DocumentosTrabalhistasResponse {
  /** Presente em perfil empresa. */
  empresaId?: string
  /** Presente em perfil centro de custo. */
  centroCustoId?: string
  categorias: CategoriaDocumentoTrabalhista[]
  cobertura: {
    marcados: number
    total: number
    percentual: number
  }
}

export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface UpdateDocumentoTrabalhistaBody {
  possui: boolean
}
