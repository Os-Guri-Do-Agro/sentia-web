import Link from 'next/link'
import type { BlogArtigoCard } from '@/types/api/blog'
import { colors } from '@/app/colors'

function formatDate(value: string | null): string {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d
    .toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
    .toUpperCase()
}

type Props = {
  article: BlogArtigoCard
  /** tipo a = com capa; b1 = sem capa mas altura justificada; b2 = sem capa sem justificação */
  variant?: 'a' | 'b1' | 'b2'
}

export function BlogArticleCard({ article, variant = 'b2' }: Props) {
  const justifyHeight = variant === 'b1'
  const showCover = variant === 'a' && Boolean(article.capaUrl)

  return (
    <Link
      href={`/blog/${article.slug}`}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-opacity hover:opacity-95 ${justifyHeight ? 'min-h-[420px]' : ''}`}
      style={{ borderColor: colors.grayLight }}
    >
      {showCover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.capaUrl!}
          alt={article.capaAlt || article.titulo}
          className="aspect-[1.91/1] w-full object-cover"
        />
      ) : justifyHeight ? (
        <div className="aspect-[1.91/1] w-full" aria-hidden />
      ) : null}

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h2
          className="line-clamp-3 text-xl font-bold leading-snug"
          style={{ color: colors.black }}
          title={article.titulo}
        >
          {article.titulo}
        </h2>

        {article.resumo ? (
          <p className="mt-3 line-clamp-4 text-sm leading-relaxed" style={{ color: colors.grayText }}>
            {article.resumo}
          </p>
        ) : null}

        <p className="mt-4 text-xs font-medium tracking-wide" style={{ color: colors.grayMuted }}>
          {article.autor.nome.toUpperCase()}
          {article.publicadoEm ? ` • ${formatDate(article.publicadoEm)}` : ''}
        </p>

        {article.tags.length > 0 ? (
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            {article.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-[4px] border px-3 py-1 text-xs font-semibold"
                style={{ borderColor: colors.blueButton, color: colors.blueButton }}
              >
                {tag.nome}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  )
}

/** Decide variantes a/b1/b2 por linha (pares). */
export function resolveCardVariants(
  items: BlogArtigoCard[],
): Array<'a' | 'b1' | 'b2'> {
  const variants: Array<'a' | 'b1' | 'b2'> = []
  for (let i = 0; i < items.length; i += 2) {
    const left = items[i]
    const right = items[i + 1]
    const leftHas = Boolean(left?.capaUrl)
    const rightHas = Boolean(right?.capaUrl)

    if (!right) {
      variants.push(leftHas ? 'a' : 'b2')
      continue
    }

    if (leftHas && rightHas) {
      variants.push('a', 'a')
    } else if (leftHas && !rightHas) {
      variants.push('a', 'b1')
    } else if (!leftHas && rightHas) {
      variants.push('b1', 'a')
    } else {
      variants.push('b2', 'b2')
    }
  }
  return variants
}
