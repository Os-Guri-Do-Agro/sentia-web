import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BlogListing } from './blogListing'
import { parseBlogOrdenar } from './blogOrdenar'
import BlogLoading from './loading'

export const metadata: Metadata = {
  title: 'Blog | Sentia',
  description:
    'Conteúdos da Sentia sobre NR-1, riscos psicossociais, compliance trabalhista e gestão de passivos.',
}

type Props = {
  searchParams: Promise<{ q?: string; ordenar?: string }>
}

export default async function BlogPage({ searchParams }: Props) {
  const sp = await searchParams
  const { ordenar, ordenarUi } = parseBlogOrdenar(sp.ordenar)
  const key = `blog-1-${sp.q ?? ''}-${sp.ordenar ?? ''}`

  return (
    <Suspense key={key} fallback={<BlogLoading />}>
      <BlogListing page={1} q={sp.q} ordenar={ordenar} ordenarUi={ordenarUi} />
    </Suspense>
  )
}
