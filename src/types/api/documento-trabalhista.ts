export type PrioridadeDocumentoTrabalhista = 'ALTA' | 'MEDIA'

export interface DocumentoTrabalhistaItem {
  id: string
  titulo: string
  subtitulo: string
  descricao: string
  prioridade: PrioridadeDocumentoTrabalhista
  ordem: number
  possui: boolean
}

export interface CategoriaDocumentoTrabalhista {
  id: string
  nome: string
  ordem: number
  documentos: DocumentoTrabalhistaItem[]
}

export interface DocumentosTrabalhistasResponse {
  empresaId: string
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
