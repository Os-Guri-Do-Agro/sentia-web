export type TipoAtualizacaoTrabalhista = 'norma_vigente' | 'atualizacao'

export type OrdemAtualizacaoTrabalhista = 'desc' | 'asc'

export type CategoriaAtualizacaoVinculo = {
  id: string
  codigo: string
  nome: string
  descricao?: string | null
}

export type CategoriaAtualizacaoCatalogo = CategoriaAtualizacaoVinculo & {
  descricao: string | null
  ordem: number
}

export type OrgaoAtualizacao = {
  id: string
  codigo: string
  nome: string
  ordem: number
}

export type AtualizacaoTrabalhistaLink = {
  url: string
  ordem: number
}

export type AtualizacaoTrabalhistaCard = {
  id: string
  titulo: string
  resumo: string
  dataPublicacao: string | null
  orgaosLabel: string
  links: AtualizacaoTrabalhistaLink[]
}

export type TotalPorCategoria = {
  codigo: string
  total: number
}

export type AtualizacaoTrabalhistaFeed = {
  itens: AtualizacaoTrabalhistaCard[]
  totalPages: number
  /** `null` quando a API não envia o campo. */
  totaisPorCategoria: TotalPorCategoria[] | null
}
