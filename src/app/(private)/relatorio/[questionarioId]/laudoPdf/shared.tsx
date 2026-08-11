'use client'

import { formatQuestionarioDataDiaMesAnoPtBR } from '@/app/service/questionarioDataFormat'
import { colors } from '@/app/colors'

export function riscoStyle(risco?: string) {
  const key = (risco ?? '').toLowerCase()
  if (key.includes('baixo') || key.includes('baixa')) return 'bg-emerald-100 text-emerald-700'
  if (
    key.includes('moderado') ||
    key.includes('moderada') ||
    key.includes('média') ||
    key.includes('media') ||
    key.includes('medio') ||
    key.includes('médio')
  ) {
    return 'bg-amber-100 text-amber-700'
  }
  if (key.includes('grave')) return 'bg-orange-100 text-orange-700'
  if (key.includes('cr')) return 'bg-rose-100 text-rose-700'
  if (key.includes('alto') || key.includes('alta') || key.includes('elevado')) {
    return 'bg-rose-100 text-rose-700'
  }
  return 'bg-gray-100 text-gray-700'
}

export function RiscoBadge({ valor }: { valor?: string | null }) {
  const texto = valor?.trim()
  if (!texto) return <span className="text-sm text-slate-500">—</span>
  return (
    <span
      className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(texto)}`}
    >
      {texto}
    </span>
  )
}

export function MiniFieldPdf({
  label,
  value,
  valueClassName = 'text-sm',
  /** Se true, o valor pode quebrar linha em vez de truncar. */
  wrap = false,
}: {
  label: string
  value: string
  valueClassName?: string
  wrap?: boolean
}) {
  return (
    <div className="min-w-0 overflow-hidden">
      <p className="truncate text-[11px] font-medium tracking-wide" style={{ color: colors.grayText }}>
        {label}
      </p>
      <p
        className={`mt-0.5 font-bold leading-snug ${wrap ? 'break-words whitespace-normal' : 'truncate'} ${valueClassName}`}
        style={{ color: colors.black }}
        title={value}
      >
        {value}
      </p>
    </div>
  )
}

export function formatarDataEmissaoRelatorio(valor?: string | Date | null): string {
  const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
  if (typeof valor === 'string' && valor.trim()) {
    const formatada = formatQuestionarioDataDiaMesAnoPtBR(valor)
    if (formatada) return formatada
  }
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toLocaleDateString('pt-BR', opts)
  }
  return new Date().toLocaleDateString('pt-BR', opts)
}

export function iniciaisNome(nome?: string | null): string {
  if (!nome?.trim()) return ''
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return ''
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}
