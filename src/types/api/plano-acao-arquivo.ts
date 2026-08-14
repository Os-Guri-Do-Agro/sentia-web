/** Anexo de evidência de uma ação (`docs/plano-acao-arquivos-front.md`). */
export type PlanoAcaoArquivo = {
  id: string
  storagePath: string
  nomeArquivo: string
  contentType: string
  tamanhoBytes: number
  createdAt: string
  updatedAt: string | null
  createdBy: string | null
  updatedBy: string | null
  arquivoUrl: string
  planoAcaoAcaoId?: string
  planoAcaoDocumentoTrabalhistaId?: string
  planoAcaoRelatorioSemestralId?: string
  planoAcaoInsightsRiscosId?: string
}
