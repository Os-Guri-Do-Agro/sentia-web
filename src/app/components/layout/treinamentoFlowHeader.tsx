'use client'

import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import { IconeCheckCertificadoAzul, IconeCheckCertificadoCinza } from '@/icons/icons'

export default function TreinamentoFlowHeader({
  percentual,
  onBack,
  concluido = false,
}: {
  percentual: number
  onBack: () => void
  concluido?: boolean
}) {
  const pct = Math.max(0, Math.min(100, Math.round(percentual)))
  const Icone = concluido || pct >= 100 ? IconeCheckCertificadoAzul : IconeCheckCertificadoCinza

  return (
    <header
      className="flex h-16 shrink-0 items-center gap-4 border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md p-1 hover:opacity-80"
        style={{ color: colors.black }}
        onClick={onBack}
        aria-label="Voltar"
      >
        <ArrowLeft size={22} aria-hidden />
        Voltar
      </button>

      <div className="mx-auto flex min-w-0 max-w-md flex-1 items-center gap-3">
        <span className="shrink-0 text-sm font-medium text-black">
          Progresso
        </span>
        <div
          className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full"
          style={{ backgroundColor: '#E5E7EB' }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${pct}%`,
              backgroundColor: '#047857',
            }}
          />
        </div>
        <span className="shrink-0 text-sm font-semibold text-black">{pct}%</span>
      </div>

      <Icone className="size-7 shrink-0" aria-hidden />
    </header>
  )
}
