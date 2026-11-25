import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { ArrowLeft } from 'lucide-react'
import {
  BlogArticleCard,
  resolveCardVariants,
} from '@/app/components/blog/blogArticleCard'
import { BlogCta } from '@/app/components/blog/blogCta'
import { JoelTrajectory } from '@/app/components/blog/joelTrajectory'
import { fetchBlogAutor } from '@/app/service/blogPublic'
import { colors } from '@/app/colors'
import BlogLoading from '../../loading'

type Props = {
  params: Promise<{ autorSlug: string }>
  searchParams?: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { autorSlug } = await params
  try {
    const data = await fetchBlogAutor(autorSlug, { page: 1 })
    return {
      title: `${data.autor.nome} | Blog Sentia`,
      description: `${data.autor.cargo} — artigos no Blog Sentia`,
    }
  } catch {
    return { title: 'Autor | Blog Sentia' }
  }
}

async function BlogAutorContent({ params }: Props) {
  const { autorSlug } = await params

  let data
  try {
    data = await fetchBlogAutor(autorSlug, { page: 1, pageSize: 4 })
  } catch {
    notFound()
  }

  const variants = resolveCardVariants(data.itens)
  const showTrajectory = data.autor.slug === 'joel-lopes' && data.total > 0

  return (
    <div>
      <Link
        href="/blog"
        aria-label="Voltar"
        className="inline-flex cursor-pointer items-center gap-2 rounded-md text-sm font-medium"
        style={{ color: colors.black }}
      >
        <ArrowLeft className="size-4 shrink-0" strokeWidth={2} aria-hidden />
        Voltar
      </Link>

      <div className="mt-4">
        <Image
          src="/betaProfileMan2.png"
          alt=""
          width={56}
          height={56}
          className="mb-2 size-10 object-contain sm:size-12"
          priority
        />
        <p className="text-3xl font-bold sm:text-4xl" style={{ color: colors.black }}>
          Blog Sentia
        </p>
        <p className="text-sm leading-relaxed" style={{ color: colors.black }}>
          Leia nossos conteúdos :D
        </p>
      </div>

      <h1 className="mt-8 text-4xl font-bold" style={{ color: colors.black }}>
        {data.autor.nome}
      </h1>
      <p className="mt-1 text-base font-bold" style={{ color: colors.black }}>
        {data.autor.cargo}
      </p>

      <div className="mt-2">
        {data.autor.fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.autor.fotoUrl}
            alt={data.autor.nome}
            className="size-22 rounded-full object-cover"
          />
        ) : null}
        {data.autor.sobreHtml ? (
          <div
            className="prose prose-neutral mt-2 max-w-3xl leading-relaxed"
            style={{ color: colors.black }}
            dangerouslySetInnerHTML={{ __html: data.autor.sobreHtml }}
          />
        ) : null}
      </div>

      {showTrajectory ? <JoelTrajectory /> : null}

      <section className="mt-14">
        <h2 className="text-2xl font-bold" style={{ color: colors.black }}>
          Artigos por {data.autor.nome}
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {data.itens.map((article, index) => (
            <BlogArticleCard
              key={article.id}
              article={article}
              variant={variants[index] ?? 'b2'}
            />
          ))}
        </div>
        {data.itens.length === 0 ? (
          <p className="mt-6 text-sm" style={{ color: colors.grayMuted }}>
            Nenhum artigo publicado por este autor.
          </p>
        ) : null}
        <Link
          href="/blog"
          className="mt-8 inline-flex rounded-[8px] px-4 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: colors.black }}
        >
          Ver todos
        </Link>
      </section>

      <BlogCta />
    </div>
  )
}

export default async function BlogAutorPage({ params }: Props) {
  const { autorSlug } = await params

  return (
    <Suspense key={`autor-${autorSlug}`} fallback={<BlogLoading />}>
      <BlogAutorContent params={Promise.resolve({ autorSlug })} />
    </Suspense>
  )
}
