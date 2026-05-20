/** Resposta normalizada dos resumos gerados por IA no relatório. */
export type ResumosRelatorioIa = {
  colaborador?: {
    resumo?: string
    acoesRecomendadas?: string[]
  }
  departamento?: {
    resumo?: string
  }
}

/** Payload bruto da API (ações podem vir string ou array). */
export type ResumosRelatorioIaRaw = {
  colaborador?: {
    resumo?: string
    acoesRecomendadas?: string[] | string
  }
  departamento?: {
    resumo?: string
  }
}
