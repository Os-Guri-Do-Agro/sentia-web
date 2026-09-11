'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { colors } from '@/app/colors'
import { ABAS_HOME, homeAbaHref, resolveHomeAba } from './constants'

export default function HomeTabs() {
  const searchParams = useSearchParams()
  const abaAtiva = resolveHomeAba(searchParams.get('aba'))

  return (
    <nav
      className="flex max-w-[min(100%,42rem)] flex-wrap items-center justify-center gap-1.5 sm:gap-2"
      aria-label="Seções da Home"
    >
      {ABAS_HOME.map(({ id, label }) => {
        const selecionada = abaAtiva === id
        return (
          <Link
            key={id}
            href={homeAbaHref(id)}
            scroll={false}
            aria-current={selecionada ? 'page' : undefined}
            className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-90 sm:px-3 sm:py-1.5 sm:text-sm lg:px-4 lg:py-2"
            style={
              selecionada
                ? {
                    backgroundColor: colors.blueButton,
                    color: colors.white,
                    border: `1px solid ${colors.blueButton}`,
                  }
                : {
                    backgroundColor: colors.white,
                    color: colors.black,
                    border: `1px solid ${colors.grayLight}`,
                  }
            }
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
