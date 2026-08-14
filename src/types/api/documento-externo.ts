export type DocumentoExterno = {
  id: string
  storagePath: string
  nomeArquivo: string
  contentType: string
  tamanhoBytes: number
  empresaId: string | null
  centroCustoId: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: string | null
  updatedBy: string | null
  arquivoUrl: string
}

export type DocumentoExternoListagem = {
  itens: DocumentoExterno[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
