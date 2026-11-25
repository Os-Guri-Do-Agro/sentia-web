import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BlogListing } from '../../blogListing'
import { parseBlogOrdenar } from '../../blogOrdenar'
import BlogLoading from '../../loading'

type Props = {
  params: Promise<{ n: string }>
  searchParams: Promise<{ q?: string; ordenar?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { n } = await params
  return {
    title: `Blog — página ${n} | Sentia`,
    description:
      'Conteúdos da Sentia sobre NR-1, riscos psicossociais, compliance trabalhista e gestão de passivos.',
  }
}

export default async function BlogPageN({ params, searchParams }: Props) {
  const { n } = await params
  const page = Number(n)
  if (!Number.isFinite(page) || page < 2) notFound()
  const sp = await searchParams
  const { ordenar, ordenarUi } = parseBlogOrdenar(sp.ordenar)
  const key = `blog-${page}-${sp.q ?? ''}-${sp.ordenar ?? ''}`

  return (
    <Suspense key={key} fallback={<BlogLoading />}>
      <BlogListing page={page} q={sp.q} ordenar={ordenar} ordenarUi={ordenarUi} />
    </Suspense>
  )
}
