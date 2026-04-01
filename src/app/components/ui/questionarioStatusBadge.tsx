'use client'

import type { QuestionarioStatusVariant } from './questionarioStatusDisplay'

const BADGE_STYLES: Record<
  QuestionarioStatusVariant,
  { backgroundColor: string; color: string }
> = {
  finalizado: { backgroundColor: '#d1fae5', color: '#000000' },
  prazo: { backgroundColor: '#e0e7ff', color: '#312e81' },
  neutro: { backgroundColor: '#f3f4f6', color: '#4b5563' },
}

type QuestionarioStatusBadgeProps = {
  variant: QuestionarioStatusVariant
  label: string
}

const BADGE_WIDTH_REM = 8

export default function QuestionarioStatusBadge({ variant, label }: QuestionarioStatusBadgeProps) {
  const s = BADGE_STYLES[variant]
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center text-center text-sm font-medium px-2 py-1.5 rounded-md whitespace-nowrap tabular-nums"
      style={{
        backgroundColor: s.backgroundColor,
        color: s.color,
        width: `${BADGE_WIDTH_REM}rem`,
        minWidth: `${BADGE_WIDTH_REM}rem`,
      }}
    >
      {label}
    </span>
  )
}
