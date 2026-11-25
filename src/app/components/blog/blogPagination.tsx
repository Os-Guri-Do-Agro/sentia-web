'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BlogNavLoading } from '@/app/components/blog/blogNavLoading'
import { colors } from '@/app/colors'

type Props = {
  basePath: string
  page: number
  totalPages: number
  query?: Record<string, string | undefined>
  children: ReactNode
}

function hrefFor(basePath: string, page: number, query?: Props['query']) {
  const path =
    page <= 1
      ? basePath
      : basePath.endsWith('/')
        ? `${basePath}page/${page}`
        : `${basePath}/page/${page}`

  const params = new URLSearchParams()
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v) params.set(k, v)
    }
  }
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

function buildPageItems(page: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 9) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  if (page <= 4) {
    return [...Array.from({ length: 8 }, (_, i) => i + 1), 'ellipsis', totalPages]
  }

  if (page >= totalPages - 3) {
    const start = totalPages - 7
    return [1, 'ellipsis', ...Array.from({ length: 8 }, (_, i) => start + i)]
  }

  return [
    1,
    'ellipsis',
    page - 2,
    page - 1,
    page,
    page + 1,
    page + 2,
    'ellipsis',
    totalPages,
  ]
}

const btnBase =
  'inline-flex h-9 items-center justify-center rounded-md border text-sm font-medium transition-colors'

export function BlogPagination({ basePath, page, totalPages, query, children }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [pendingPage, setPendingPage] = useState(page)

  if (totalPages <= 1) {
    return <>{children}</>
  }

  const activePage = isPending ? pendingPage : page
  const items = buildPageItems(activePage, totalPages)
  const border = '#E5E5E5'
  const canPrev = activePage > 1
  const canNext = activePage < totalPages

  function irPara(n: number) {
    if (n === page && !isPending) return
    if (n < 1 || n > totalPages) return
    setPendingPage(n)
    startTransition(() => {
      router.push(hrefFor(basePath, n, query))
    })
  }

  return (
    <>
      {isPending ? <BlogNavLoading /> : children}

      <nav
        className="mt-10 flex flex-wrap items-center justify-end gap-1.5 sm:gap-2"
        aria-label="Paginação"
        aria-busy={isPending || undefined}
      >
        {canPrev ? (
          <button
            type="button"
            onClick={() => irPara(activePage - 1)}
            className={`${btnBase} cursor-pointer gap-1 px-3`}
            style={{ borderColor: border, color: colors.black }}
          >
            <ChevronLeft className="size-4" aria-hidden />
            Anterior
          </button>
        ) : (
          <span
            className={`${btnBase} gap-1 cursor-default px-3`}
            style={{ borderColor: border, color: colors.grayMuted }}
            aria-disabled
          >
            <ChevronLeft className="size-4" aria-hidden />
            Anterior
          </span>
        )}

        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              className={`${btnBase} min-w-9 cursor-default px-2`}
              style={{ borderColor: border, color: colors.grayMuted }}
              aria-hidden
            >
              …
            </span>
          ) : (
            <button
              type="button"
              key={item}
              onClick={() => irPara(item)}
              className={`${btnBase} min-w-9 cursor-pointer px-2`}
              style={{
                borderColor: item === activePage ? colors.black : border,
                backgroundColor: item === activePage ? colors.black : colors.white,
                color: item === activePage ? colors.white : colors.black,
              }}
              aria-current={item === activePage ? 'page' : undefined}
            >
              {item}
            </button>
          ),
        )}

        {canNext ? (
          <button
            type="button"
            onClick={() => irPara(activePage + 1)}
            className={`${btnBase} cursor-pointer gap-1 px-3`}
            style={{ borderColor: border, color: colors.black }}
          >
            Próxima
            <ChevronRight className="size-4" aria-hidden />
          </button>
        ) : (
          <span
            className={`${btnBase} gap-1 cursor-default px-3`}
            style={{ borderColor: border, color: colors.grayMuted }}
            aria-disabled
          >
            Próxima
            <ChevronRight className="size-4" aria-hidden />
          </span>
        )}
      </nav>
    </>
  )
}
