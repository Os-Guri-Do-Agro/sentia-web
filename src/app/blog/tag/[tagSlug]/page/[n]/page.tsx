import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BlogListing } from '../../../../blogListing'
import { parseBlogOrdenar } from '../../../../blogOrdenar'
import BlogLoading from '../../../../loading'

type Props = {
  params: Promise<{ tagSlug: string; n: string }>
  searchParams: Promise<{ q?: string; ordenar?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tagSlug, n } = await params
  return {
    title: `${tagSlug} — página ${n} | Blog Sentia`,
  }
}

export default async function BlogTagPageN({ params, searchParams }: Props) {
  const { tagSlug, n } = await params
  const page = Number(n)
  if (!Number.isFinite(page) || page < 2) notFound()
  const sp = await searchParams
  const { ordenar, ordenarUi } = parseBlogOrdenar(sp.ordenar)
  const key = `tag-${tagSlug}-${page}-${sp.q ?? ''}-${sp.ordenar ?? ''}`

  return (
    <Suspense key={key} fallback={<BlogLoading />}>
      <BlogListing
        page={page}
        tagSlug={tagSlug}
        q={sp.q}
        ordenar={ordenar}
        ordenarUi={ordenarUi}
      />
    </Suspense>
  )
}
