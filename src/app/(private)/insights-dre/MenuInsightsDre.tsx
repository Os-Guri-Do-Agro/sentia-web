'use client'

import { colors } from '@/app/colors'
import { ABAS_INSIGHTS_DRE, type InsightsDreAbaId } from './constants'

export default function MenuInsightsDre({
  ativa,
  onChange,
}: {
  ativa: InsightsDreAbaId
  onChange: (id: InsightsDreAbaId) => void
}) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Seções Insights DRE">
      {ABAS_INSIGHTS_DRE.map(({ id, label }) => {
        const selecionada = ativa === id
        return (
          <button
            key={id}
            type="button"
            aria-current={selecionada ? 'page' : undefined}
            onClick={() => onChange(id)}
            className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: selecionada ? colors.black : colors.white,
              color: selecionada ? colors.white : colors.black,
            }}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}
