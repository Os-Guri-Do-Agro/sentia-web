'use client'

import type { QuestionarioStatusVariant } from './questionarioStatusDisplay'
import { colors } from '@/app/colors'

const BADGE_STYLES: Record<
  QuestionarioStatusVariant,
  { backgroundColor: string; color: string }
> = {
  finalizado: { backgroundColor: '#d1fae5', color: colors.black },
  prazo: { backgroundColor: '#e0e7ff', color: colors.black },
  neutro: { backgroundColor: '#f3f4f6', color: colors.black },
}

const BADGE_WIDTH_REM = 8
const ROW_HIGHLIGHT_BLUE = '#306ED0'

const badgeClassName =
  'inline-flex shrink-0 items-center justify-center text-center text-sm font-medium px-2 py-1.5 rounded-md whitespace-nowrap tabular-nums transition-colors duration-150'

type QuestionarioStatusBadgeProps = {
  variant: QuestionarioStatusVariant
  label: string
  /** Só usado na home (`QuestList`): texto azul quando o menu da linha está aberto. */
  rowHighlighted?: boolean
}

export default function QuestionarioStatusBadge({
  variant,
  label,
  rowHighlighted,
}: QuestionarioStatusBadgeProps) {
  const s = BADGE_STYLES[variant]
  return (
    <span
      className={badgeClassName}
      style={{
        backgroundColor: s.backgroundColor,
        color: rowHighlighted ? ROW_HIGHLIGHT_BLUE : s.color,
        width: `${BADGE_WIDTH_REM}rem`,
        minWidth: `${BADGE_WIDTH_REM}rem`,
      }}
    >
      {label}
    </span>
  )
}
