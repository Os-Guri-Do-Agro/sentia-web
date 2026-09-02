'use client'

import Link from 'next/link'
import { colors } from '@/app/colors'
import {
  metaRelatorioCompliance,
  type RelatorioComplianceTipo,
} from '@/app/(private)/relatorios/constants'
import { IconeRelatorioEstrela } from '@/icons/icons'
import { ABAS_INSIGHTS_DRE, insightsDreAbaHref, type InsightsDreAbaId } from './constants'

const RELATORIO_POR_ABA: Record<InsightsDreAbaId, RelatorioComplianceTipo> = {
  'visao-geral': 'exposicao-financeira',
  'documentos-trabalhistas': 'documentos-trabalhistas',
  'transparencia-salarial': 'transparencia-salarial',
  'insights-riscos': 'insights-riscos',
}

export default function MenuInsightsDre({ ativa }: { ativa: InsightsDreAbaId }) {
  const hrefRelatorio = metaRelatorioCompliance(RELATORIO_POR_ABA[ativa]).href

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav className="flex flex-wrap gap-2" aria-label="Seções Compliance">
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

      <Link
        href={hrefRelatorio}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/80 bg-white px-3 text-sm font-semibold leading-none transition-opacity hover:opacity-90 cursor-pointer"
        style={{ color: colors.blueButton }}
      >
        <span className="leading-none">Relatório</span>
        <IconeRelatorioEstrela className="block shrink-0" />
      </Link>
    </div>
  )
}
