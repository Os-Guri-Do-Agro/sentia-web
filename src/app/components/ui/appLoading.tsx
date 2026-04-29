'use client'

import { colors } from '@/app/colors'
import { Loader2 } from 'lucide-react'
type AppLoadingProps = {
  text?: string
  className?: string
  iconClassName?: string
}

export default function AppLoading({
  text = 'Carregando...',
  className = 'flex w-full flex-col items-center justify-center gap-3 py-12',
  iconClassName = 'size-6 animate-[spin_1.6s_linear_infinite]',
}: AppLoadingProps) {
  return (
    <div
      className={className}
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <Loader2 className={iconClassName} style={{ color: colors.black }} />
      <span className="text-sm font-medium" style={{ color: colors.grayText }}>
        {text}
      </span>
    </div>
  )
}
