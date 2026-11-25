'use client'

import Image from 'next/image'
import { useCallback, useState, type ReactNode } from 'react'
import { BlogFiltros } from '@/app/components/blog/blogFiltros'
import { BlogTagPills } from '@/app/components/blog/blogTagPills'
import { colors } from '@/app/colors'
import type { BlogTag } from '@/types/api/blog'

type Props = {
  tagNome?: string | null
  tags: BlogTag[]
  tagSlug?: string
  q?: string
  ordenarUi?: 'recentes' | 'antigos'
  ordenarApi: 'recentes' | 'antigos'
  basePath: string
  children: ReactNode
}

export function BlogListingClient({
  tagNome,
  tags,
  tagSlug,
  q,
  ordenarUi,
  ordenarApi,
  basePath,
  children,
}: Props) {
  const [filterPending, setFilterPending] = useState(false)
  const onPendingChange = useCallback((pending: boolean) => {
    setFilterPending(pending)
  }, [])

  return (
    <>
      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Image
            src="/betaProfileMan2.png"
            alt=""
            width={50}
            height={50}
            className="mb-3 size-10 object-contain sm:size-12"
            priority
          />
          <h1 className="text-3xl font-bold sm:text-4xl" style={{ color: colors.black }}>
            {tagNome || 'Blog Sentia'}
          </h1>
          {!tagNome ? (
            <p className="mt-1 text-sm leading-relaxed" style={{ color: colors.black }}>
              Leia nossos conteúdos :D
            </p>
          ) : null}
        </div>

        <BlogFiltros
          basePath={basePath}
          q={q}
          ordenar={ordenarUi}
          onPendingChange={onPendingChange}
        />
      </div>

      <BlogTagPills
        tags={tags}
        tagSlug={tagSlug}
        query={{ q, ordenar: ordenarUi ?? ordenarApi }}
        contentPending={filterPending}
      >
        {children}
      </BlogTagPills>
    </>
  )
}
