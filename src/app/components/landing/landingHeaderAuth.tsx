'use client'

import Link from 'next/link'
import { Avatar } from '@heroui/react'
import { colors } from '@/app/colors'
import { useLandingSession } from '@/app/components/landing/useLandingSession'
import { IconeHome } from '@/icons/icons'

export default function LandingHeaderAuth() {
  const { isLoggedIn, homePath, displayName, initials } = useLandingSession()

  if (isLoggedIn) {
    return (
      <div className="flex min-w-0 shrink-0 items-center justify-end gap-2 justify-self-end">
        <div className="flex items-center gap-2 sm:gap-3">
          <Avatar size="sm" className="shrink-0">
            <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
              {initials}
            </Avatar.Fallback>
          </Avatar>
          <span
            className="hidden max-w-[140px] truncate text-sm font-semibold sm:block sm:max-w-[180px] sm:text-base"
            style={{ color: colors.black }}
            title={displayName}
          >
            {displayName}
          </span>
          <Link
            href={homePath}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 sm:px-4 sm:py-2.5 sm:text-base"
            style={{ backgroundColor: colors.black }}
            aria-label="Ir para minha conta"
          >
            <IconeHome className="size-4 shrink-0 sm:size-5" aria-hidden />
            <span className="hidden sm:inline">Minha conta</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-w-0 shrink-0 items-center justify-end gap-2 justify-self-end">
      <Link
        href="/login"
        className="text-sm font-normal whitespace-nowrap border border-black rounded-[10px] px-4 py-2 sm:text-base"
        style={{ color: colors.black }}
      >
        Entrar
      </Link>
      <Link
        href="/cadastro"
        className="inline-flex items-center justify-center rounded-[10px] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: colors.black }}
      >
        Criar conta
      </Link>
    </div>
  )
}
