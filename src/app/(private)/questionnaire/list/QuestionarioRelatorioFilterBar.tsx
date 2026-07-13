'use client'

import { colors } from '@/app/colors'

export type RelatorioFiltro = 'todos' | 'ativos' | 'finalizados' | 'arquivados'

const FILTROS: { id: RelatorioFiltro; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'ativos', label: 'Ativos' },
  { id: 'finalizados', label: 'Finalizados' },
  { id: 'arquivados', label: 'Arquivados' },
]

export default function QuestionarioRelatorioFilterBar({
  filtro,
  onChange,
  className = '',
}: {
  filtro: RelatorioFiltro
  onChange: (filtro: RelatorioFiltro) => void
  className?: string
}) {
  return (
    <nav className={`flex flex-wrap gap-2 ${className}`} aria-label="Filtrar relatórios">
      {FILTROS.map(({ id, label }) => {
        const selecionado = filtro === id
        return (
          <button
            key={id}
            type="button"
            aria-current={selecionado ? 'true' : undefined}
            onClick={() => onChange(id)}
            className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors hover:opacity-90"
            style={{
              backgroundColor: selecionado ? colors.black : '#F5F5F5',
              color: selecionado ? colors.white : colors.black,
            }}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}
