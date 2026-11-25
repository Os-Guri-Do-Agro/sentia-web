import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BlogListing } from '../../blogListing'
import { parseBlogOrdenar } from '../../blogOrdenar'
import BlogLoading from '../../loading'
import { fetchBlogTag } from '@/app/service/blogPublic'

type Props = {
  params: Promise<{ tagSlug: string }>
  searchParams: Promise<{ q?: string; ordenar?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tagSlug } = await params
  try {
    const data = await fetchBlogTag(tagSlug, { page: 1 })
    return {
      title: `${data.tag.nome} | Blog Sentia`,
      description: data.tag.introducao,
    }
  } catch {
    return { title: 'Tag | Blog Sentia' }
  }
}

export default async function BlogTagPage({ params, searchParams }: Props) {
  const { tagSlug } = await params
  const sp = await searchParams
  const { ordenar, ordenarUi } = parseBlogOrdenar(sp.ordenar)
  const key = `tag-${tagSlug}-1-${sp.q ?? ''}-${sp.ordenar ?? ''}`

  return (
    <Suspense key={key} fallback={<BlogLoading />}>
      <BlogListing
        page={1}
        tagSlug={tagSlug}
        q={sp.q}
        ordenar={ordenar}
        ordenarUi={ordenarUi}
      />
    </Suspense>
  )
}
