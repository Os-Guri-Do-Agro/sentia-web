'use client'

import { colors } from '@/app/colors'
import RadioPopoverSelect, {
  type RadioPopoverSelectOption,
} from '@/app/components/ui/radioPopoverSelect'
import type { TipoQuestionario } from '@/types/models/questionario'

export type RelatorioFiltro = 'todos' | 'ativos' | 'finalizados' | 'arquivados'

export type RelatorioTipoFiltro = TipoQuestionario | ''

const FILTROS: { id: RelatorioFiltro; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'ativos', label: 'Ativos' },
  { id: 'finalizados', label: 'Finalizados' },
  { id: 'arquivados', label: 'Arquivados' },
]

export const TIPOS_RELATORIO_FILTRO: RadioPopoverSelectOption[] = [
  { value: '', label: 'Todos' },
  { value: 'NR1_COPSOQ', label: 'NR-1' },
  { value: 'PESQUISA_PULSO', label: 'Pulso' },
  { value: 'PESQUISA_CLIMA', label: 'Clima' },
  { value: 'ENPS', label: 'eNPS' },
  { value: 'PERSONALIZADO', label: 'Personalizado' },
]

const filtroSelectClass =
  'w-full min-w-[8.5rem] rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-10 text-left text-sm outline-none transition-shadow focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

export default function QuestionarioRelatorioFilterBar({
  filtro,
  onChange,
  tipo,
  onTipoChange,
  responsavel,
  onResponsavelChange,
  opcoesResponsavel,
  onLimparFiltros,
  className = '',
}: {
  filtro: RelatorioFiltro
  onChange: (filtro: RelatorioFiltro) => void
  tipo: RelatorioTipoFiltro
  onTipoChange: (tipo: RelatorioTipoFiltro) => void
  responsavel: string
  onResponsavelChange: (responsavel: string) => void
  opcoesResponsavel: RadioPopoverSelectOption[]
  onLimparFiltros: () => void
  className?: string
}) {
  const temFiltroExtra = Boolean(tipo || responsavel)

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <nav className="flex flex-wrap gap-2" aria-label="Filtrar relatórios por status">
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

      <div className="flex flex-wrap items-center gap-2">
        <RadioPopoverSelect
          id="relatorio-filtro-tipo"
          label="Tipo"
          hideLabel
          triggerIcon="chevron"
          className="relative w-auto min-w-[8.5rem]"
          value={tipo}
          onChange={(v) => onTipoChange(v as RelatorioTipoFiltro)}
          options={TIPOS_RELATORIO_FILTRO}
          placeholder="Tipo"
          popoverTitle="Tipo"
          triggerClassName={filtroSelectClass}
        />
        <RadioPopoverSelect
          id="relatorio-filtro-responsavel"
          label="Responsável"
          hideLabel
          triggerIcon="chevron"
          className="relative w-auto min-w-[9.5rem]"
          value={responsavel}
          onChange={onResponsavelChange}
          options={opcoesResponsavel}
          placeholder="Responsável"
          popoverTitle="Responsável"
          triggerClassName={filtroSelectClass}
        />
        {temFiltroExtra ? (
          <button
            type="button"
            onClick={onLimparFiltros}
            className="ml-1 cursor-pointer text-sm font-medium text-black underline-offset-2 hover:text-slate-800 hover:underline"
          >
            Limpar filtros
          </button>
        ) : null}
      </div>
    </div>
  )
}
