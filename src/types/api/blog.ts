export type BlogTag = {
  id: string
  nome: string
  slug: string
  introducao: string
  ativo: boolean
}

export type BlogAutor = {
  id: string
  nome: string
  slug: string
  cargo: string
  sobreHtml: string | null
  fotoUrl: string | null
  ativo: boolean
}

export type BlogArtigoCard = {
  id: string
  titulo: string
  slug: string
  resumo: string | null
  capaAlt: string | null
  capaUrl: string | null
  status: string
  publicadoEm: string | null
  createdAt: string
  autor: BlogAutor
  tags: BlogTag[]
}

export type BlogArtigoDetalhe = BlogArtigoCard & {
  conteudoHtml: string
  relacionados?: BlogArtigoCard[]
}

export type BlogPaginated<T> = {
  itens: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type BlogTagDetalhe = BlogPaginated<BlogArtigoCard> & {
  tag: BlogTag
}

export type BlogAutorDetalhe = BlogPaginated<BlogArtigoCard> & {
  autor: BlogAutor
}
