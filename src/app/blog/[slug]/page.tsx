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
import { fetchBlogArtigo } from '@/app/service/blogPublic'
import { colors } from '@/app/colors'
import BlogLoading from '../loading'

type Props = { params: Promise<{ slug: string }> }

function formatDate(value: string | null): string {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  try {
    const artigo = await fetchBlogArtigo(slug)
    return {
      title: `${artigo.titulo} | Blog Sentia`,
      description: artigo.resumo ?? undefined,
      openGraph: {
        title: artigo.titulo,
        description: artigo.resumo ?? undefined,
        images: artigo.capaUrl ? [{ url: artigo.capaUrl }] : undefined,
        type: 'article',
      },
      twitter: {
        card: 'summary_large_image',
        title: artigo.titulo,
        description: artigo.resumo ?? undefined,
        images: artigo.capaUrl ? [artigo.capaUrl] : undefined,
      },
    }
  } catch {
    return { title: 'Artigo | Blog Sentia' }
  }
}

async function BlogArtigoContent({ params }: Props) {
  const { slug } = await params
  if (slug === 'page' || slug === 'tag' || slug === 'autor') notFound()

  let artigo
  try {
    artigo = await fetchBlogArtigo(slug)
  } catch {
    notFound()
  }

  const relacionados = (artigo.relacionados ?? []).slice(0, 4)
  const variants = resolveCardVariants(relacionados)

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

      <div className="mt-5">
        <Image
          src="/betaProfileMan2.png"
          alt=""
          width={56}
          height={56}
          className="mb-3 size-12 object-contain sm:size-14"
          priority
        />
        <p className="text-3xl font-bold sm:text-4xl" style={{ color: colors.black }}>
          Blog Sentia
        </p>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: colors.grayText }}>
          Leia nossos conteúdos :D
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {artigo.tags.map((tag) => (
          <span
            key={tag.id}
            className="rounded-[8px] px-3 py-1.5 text-sm font-semibold"
            style={{ backgroundColor: colors.black, color: colors.white }}
          >
            {tag.nome}
          </span>
        ))}
      </div>

      <article
        className="mt-8 rounded-[7px] border bg-white p-4"
        style={{ borderColor: colors.grayLight }}
      >
        <div className="flex items-center gap-3">
          {artigo.autor.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={artigo.autor.fotoUrl}
              alt=""
              className="size-12 rounded-full object-cover"
            />
          ) : null}
          <div>
            <Link
              href={`/blog/autor/${artigo.autor.slug}`}
              className="text-lg font-bold"
              style={{ color: colors.black }}
            >
              {artigo.autor.nome}
            </Link>
            <p className="text-sm" style={{ color: colors.black }}>
              {artigo.autor.cargo}
            </p>
          </div>
        </div>

        {artigo.capaUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artigo.capaUrl}
            alt={artigo.capaAlt || artigo.titulo}
            className="mx-auto mt-8 aspect-[1.91/1] w-full max-w-xl rounded-xl object-cover"
          />
        ) : null}

        <p className="mt-6 text-xs font-medium tracking-wide" style={{ color: colors.grayMuted }}>
          {artigo.autor.nome.toUpperCase()}
          {artigo.publicadoEm ? ` • ${formatDate(artigo.publicadoEm).toUpperCase()}` : ''}
        </p>

        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl" style={{ color: colors.black }}>
          {artigo.titulo}
        </h1>

        <div
          className="prose prose-neutral mt-8 max-w-none text-base leading-relaxed [&_a]:text-[#1DA1F2] [&_a]:underline"
          style={{ color: colors.grayText }}
          dangerouslySetInnerHTML={{ __html: artigo.conteudoHtml }}
        />

        <div className="mt-8 flex flex-wrap gap-2">
          {artigo.tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-[4px] border px-3 py-1 text-xs font-semibold"
              style={{ borderColor: colors.blueButton, color: colors.blueButton }}
            >
              {tag.nome}
            </span>
          ))}
        </div>
      </article>

      <section className="mt-10 flex flex-col gap-4">
        <p className="text-xs font-bold tracking-wide" style={{ color: colors.grayMuted }}>
          PUBLICADO POR
        </p>
        <Link href={`/blog/autor/${artigo.autor.slug}`} className="flex items-center gap-3">
          {artigo.autor.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={artigo.autor.fotoUrl} alt="" className="size-12 rounded-full object-cover" />
          ) : null}
          <div>
            <p className="font-bold" style={{ color: colors.black }}>
              {artigo.autor.nome}
            </p>
            <p className="text-sm" style={{ color: colors.black }}>
              {artigo.autor.cargo}
            </p>
          </div>
        </Link>
      </section>

      {relacionados.length > 0 ? (
        <section className="mt-14">
          <h2 className="text-2xl font-bold" style={{ color: colors.black }}>
            Mais artigos :D
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {relacionados.map((item, index) => (
              <BlogArticleCard
                key={item.id}
                article={item}
                variant={variants[index] ?? 'b2'}
              />
            ))}
          </div>
          <Link
            href="/blog"
            className="mt-8 inline-flex rounded-[8px] px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: colors.black }}
          >
            Ver todos
          </Link>
        </section>
      ) : null}

      <BlogCta />
    </div>
  )
}

export default async function BlogArtigoPage({ params }: Props) {
  const { slug } = await params
  return (
    <Suspense key={`artigo-${slug}`} fallback={<BlogLoading />}>
      <BlogArtigoContent params={Promise.resolve({ slug })} />
    </Suspense>
  )
}
