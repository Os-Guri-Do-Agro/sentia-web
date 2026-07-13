'use client'

import { X } from 'lucide-react'

const BANNER_BG = '#E6F2EE'
const BANNER_TEXT = '#047857'

export default function CombinarRelatoriosSucessoBanner({
  onFechar,
}: {
  onFechar: () => void
}) {
  return (
    <div
      className="mb-3 flex items-start justify-between gap-4 rounded-[8px] px-4 py-[19px]"
      style={{ backgroundColor: BANNER_BG, color: BANNER_TEXT }}
      role="status"
    >
      <p className="min-w-0 text-sm font-medium leading-snug">
        Relatório combinado criado com sucesso. Os relatórios originais continuam acessíveis na
        aba "Arquivados".
      </p>
      <button
        type="button"
        onClick={onFechar}
        className="shrink-0 cursor-pointer rounded p-0.5 transition-opacity text-black hover:opacity-70"
        aria-label="Fechar mensagem"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  )
}
