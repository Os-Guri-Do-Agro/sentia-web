'use client'

import Link from 'next/link'
import { colors } from '@/app/colors'
import { ABAS_INSIGHTS_DRE, insightsDreAbaHref, type InsightsDreAbaId } from './constants'

export default function MenuInsightsDre({ ativa }: { ativa: InsightsDreAbaId }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Seções Insights DRE">
      {ABAS_INSIGHTS_DRE.map(({ id, label }) => {
        const selecionada = ativa === id
        return (
          <Link
            key={id}
            href={insightsDreAbaHref(id)}
            scroll={false}
            aria-current={selecionada ? 'page' : undefined}
            className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: selecionada ? colors.black : colors.white,
              color: selecionada ? colors.white : colors.black,
            }}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
