export type AlternativaPersonalizadoOpcao = {
  id: string
  descricao: string
}

/** Converte labels de prévia (sem id de API) em opções só para display. */
export function opcoesFromLabels(labels: string[]): AlternativaPersonalizadoOpcao[] {
  return labels.map((descricao, index) => ({
    id: `preview-${index}`,
    descricao,
  }))
}
