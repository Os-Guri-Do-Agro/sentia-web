import { api } from '@/app/service/api'
import type {
  BlogArtigoCard,
  BlogArtigoDetalhe,
  BlogAutorDetalhe,
  BlogPaginated,
  BlogTag,
  BlogTagDetalhe,
} from '@/types/api/blog'

type Envelope<T> = { success?: boolean; data?: T } | T

function unwrap<T>(raw: Envelope<T>): T {
  if (raw && typeof raw === 'object' && 'data' in raw && raw.data !== undefined) {
    return raw.data
  }
  return raw as T
}

export type BlogListQuery = {
  page?: number
  pageSize?: number
  tag?: string
  autor?: string
  q?: string
  ordenar?: 'recentes' | 'antigos'
}

function toQs(query: BlogListQuery = {}): string {
  const params = new URLSearchParams()
  if (query.page) params.set('page', String(query.page))
  if (query.pageSize) params.set('pageSize', String(query.pageSize))
  if (query.tag) params.set('tag', query.tag)
  if (query.autor) params.set('autor', query.autor)
  if (query.q) params.set('q', query.q)
  if (query.ordenar) params.set('ordenar', query.ordenar)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export async function fetchBlogLista(query: BlogListQuery = {}) {
  const raw = await api(`/blog${toQs({ pageSize: 12, ordenar: 'recentes', ...query })}`, {
    method: 'GET',
  }, { auth: false })
  return unwrap<BlogPaginated<BlogArtigoCard>>(raw)
}

export async function fetchBlogTags() {
  const raw = await api('/blog/tags', { method: 'GET' }, { auth: false })
  return unwrap<BlogTag[]>(raw)
}

export async function fetchBlogTag(slug: string, query: BlogListQuery = {}) {
  const raw = await api(
    `/blog/tags/${encodeURIComponent(slug)}${toQs({ pageSize: 12, ...query })}`,
    { method: 'GET' },
    { auth: false },
  )
  return unwrap<BlogTagDetalhe>(raw)
}

export async function fetchBlogAutor(slug: string, query: BlogListQuery = {}) {
  const raw = await api(
    `/blog/autores/${encodeURIComponent(slug)}${toQs({ pageSize: 12, ...query })}`,
    { method: 'GET' },
    { auth: false },
  )
  return unwrap<BlogAutorDetalhe>(raw)
}

export async function fetchBlogArtigo(slug: string) {
  const raw = await api(
    `/blog/${encodeURIComponent(slug)}`,
    { method: 'GET' },
    { auth: false },
  )
  return unwrap<BlogArtigoDetalhe>(raw)
}
