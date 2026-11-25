'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition, type ReactNode } from 'react'
import { BlogNavLoading } from '@/app/components/blog/blogNavLoading'
import { colors } from '@/app/colors'
import type { BlogTag } from '@/types/api/blog'

const pillBase = 'rounded-[8px] px-3 py-1.5 text-sm font-semibold transition-colors'

type Props = {
  tags: BlogTag[]
  tagSlug?: string
  /** Mantém q/ordenar ao trocar de tag */
  query?: { q?: string; ordenar?: string }
  /** Loading vindo da busca/ordenação */
  contentPending?: boolean
  children: ReactNode
}

function hrefForTag(slug: string | null, query?: Props['query']) {
  const path = slug ? `/blog/tag/${slug}` : '/blog'
  const params = new URLSearchParams()
  if (query?.q?.trim()) params.set('q', query.q.trim())
  if (query?.ordenar === 'antigos' || query?.ordenar === 'recentes') {
    params.set('ordenar', query.ordenar)
  }
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

export function BlogTagPills({
  tags,
  tagSlug,
  query,
  contentPending = false,
  children,
}: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [pendingSlug, setPendingSlug] = useState<string | null>(null)

  const selectedSlug = isPending && pendingSlug !== null ? pendingSlug : (tagSlug ?? '')
  const showLoading = isPending || contentPending

  function selecionar(slug: string | null) {
    const current = tagSlug ?? ''
    const next = slug ?? ''
    if (next === current && !isPending) return

    setPendingSlug(next)
    startTransition(() => {
      router.push(hrefForTag(slug, query))
    })
  }

  return (
    <>
      <div className="mt-5 flex flex-wrap gap-2" aria-busy={isPending || undefined}>
        <button
          type="button"
          className={`${pillBase} cursor-pointer border-0`}
          style={{
            backgroundColor: !selectedSlug ? colors.black : '#F5F5F5',
            color: !selectedSlug ? colors.white : colors.black,
          }}
          aria-pressed={!selectedSlug}
          onClick={() => selecionar(null)}
        >
          Todos
        </button>
        {tags.map((tag) => {
          const active = tag.slug === selectedSlug
          return (
            <button
              type="button"
              key={tag.id}
              className={`${pillBase} cursor-pointer border-0`}
              style={{
                backgroundColor: active ? colors.black : '#F5F5F5',
                color: active ? colors.white : colors.black,
              }}
              aria-pressed={active}
              onClick={() => selecionar(tag.slug)}
            >
              {tag.nome}
            </button>
          )
        })}
      </div>

      {showLoading ? <BlogNavLoading /> : children}
    </>
  )
}
