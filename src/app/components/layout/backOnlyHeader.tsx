'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'

export default function BackOnlyHeader({
  title,
  showProfile = false,
  trailingSlot = false,
  onBack,
}: {
  title?: string
  showProfile?: boolean
  /** Alvo de portal para ações da página (ex.: arquivar denúncia). */
  trailingSlot?: boolean
  /** Se informado, substitui o `router.back()` padrão. */
  onBack?: () => void
}) {
  const router = useRouter()

  return (
    <header
      className="relative flex h-16 shrink-0 items-center border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="inline-flex cursor-pointer items-center rounded-md p-1 gap-4 hover:opacity-80"
        style={{ color: colors.black }}
        onClick={() => {
          if (onBack) onBack()
          else router.back()
        }}
        aria-label="Voltar"
      >
        <ArrowLeft size={22} aria-hidden /> Voltar
      </button>
      {title ? (
        <h1
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[15px] font-bold"
          style={{ color: colors.grayMuted }}
        >
          {title}
        </h1>
      ) : null}
      {trailingSlot ? (
        <div id="app-header-trailing" className="ml-auto flex items-center" />
      ) : showProfile ? (
        <div className="ml-auto">
          <UserProfileDropdown />
        </div>
      ) : null}
    </header>
  )
}
