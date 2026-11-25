import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import {
  BlogArticleCard,
  resolveCardVariants,
} from '@/app/components/blog/blogArticleCard'
import { BlogCta } from '@/app/components/blog/blogCta'
import { BlogEmptyState } from '@/app/components/blog/blogEmptyState'
import { BlogListingClient } from '@/app/components/blog/blogListingClient'
import { BlogPagination } from '@/app/components/blog/blogPagination'
import { fetchBlogLista, fetchBlogTag, fetchBlogTags } from '@/app/service/blogPublic'
import { colors } from '@/app/colors'

type Props = {
  page?: number
  tagSlug?: string
  q?: string
  /** Usado na API (default recentes) */
  ordenar?: 'recentes' | 'antigos'
  /** Valor do select na UI; ausente = placeholder */
  ordenarUi?: 'recentes' | 'antigos'
}

export async function BlogListing({
  page = 1,
  tagSlug,
  q,
  ordenar = 'recentes',
  ordenarUi,
}: Props) {
  const emptyLista = {
    itens: [],
    total: 0,
    page,
    pageSize: 12,
    totalPages: 1,
  }

  const [tags, lista] = await Promise.all([
    fetchBlogTags().catch(() => []),
    (tagSlug
      ? fetchBlogTag(tagSlug, { page, q, ordenar })
      : fetchBlogLista({ page, q, ordenar })
    ).catch(() => emptyLista),
  ])

  const tagInfo =
    tagSlug && lista && typeof lista === 'object' && 'tag' in lista
      ? (lista as { tag: { nome: string; introducao: string } }).tag
      : null
  const itens = lista.itens ?? []
  const variants = resolveCardVariants(itens)
  const basePath = tagSlug ? `/blog/tag/${tagSlug}` : '/blog'

  return (
    <div>
      <Link
        href={tagSlug ? '/blog' : '/'}
        aria-label="Voltar"
        className="inline-flex cursor-pointer items-center gap-2 rounded-md text-sm font-medium"
        style={{ color: colors.black }}
      >
        <ArrowLeft className="size-4 shrink-0" strokeWidth={2} aria-hidden />
        Voltar
      </Link>

      <BlogListingClient
        tagNome={tagInfo?.nome}
        tags={tags}
        tagSlug={tagSlug}
        q={q}
        ordenarUi={ordenarUi}
        ordenarApi={ordenar}
        basePath={basePath}
      >
        {itens.length === 0 ? (
          <BlogEmptyState />
        ) : (
          <BlogPagination
            basePath={basePath}
            page={lista.page}
            totalPages={lista.totalPages}
            query={{ q, ordenar: ordenarUi ?? ordenar }}
          >
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {itens.map((article, index) => (
                <BlogArticleCard
                  key={article.id}
                  article={article}
                  variant={variants[index] ?? 'b2'}
                />
              ))}
            </div>
          </BlogPagination>
        )}
      </BlogListingClient>

      <BlogCta />
    </div>
  )
}
