'use client'

import { initialsFromName } from '@/app/service/decodeJwtPayload'

const BADGE_PALETTE = [
  { bg: '#DBEAFE', color: '#2563EB' },
  { bg: '#EDE9FE', color: '#7C3AED' },
  { bg: '#D1FAE5', color: '#059669' },
  { bg: '#FCE7F3', color: '#DB2777' },
  { bg: '#FFEDD5', color: '#EA580C' },
] as const

function paletteIndexFromName(name: string): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash + name.charCodeAt(i)) % 2147483647
  }
  return hash % BADGE_PALETTE.length
}

type QuestionarioCreatedByBadgeProps = {
  name?: string | null
  className?: string
}

export default function QuestionarioCreatedByBadge({
  name,
  className = '',
}: QuestionarioCreatedByBadgeProps) {
  const trimmed = name?.trim() ?? ''
  if (!trimmed) return null

  const initials = initialsFromName(trimmed)
  const palette = BADGE_PALETTE[paletteIndexFromName(trimmed)]!

  return (
    <span
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${className}`}
      style={{ backgroundColor: palette.bg, color: palette.color }}
      title={trimmed}
      aria-label={`Criado por ${trimmed}`}
    >
      {initials}
    </span>
  )
}
