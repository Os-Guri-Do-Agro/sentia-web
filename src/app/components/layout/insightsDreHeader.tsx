'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'
import { ADMIN_HOME_PATH } from '@/app/service/auth'
import {
  HREF_DOCUMENTOS_TRABALHISTAS,
  HREF_PLANOS_DOCUMENTOS_TRABALHISTAS,
} from '@/app/(private)/insights-dre/constants'

export default function InsightsDreHeader() {
  const router = useRouter()
  const pathname = usePathname()

  const voltarHref =
    pathname === HREF_PLANOS_DOCUMENTOS_TRABALHISTAS ||
    pathname.startsWith(`${HREF_PLANOS_DOCUMENTOS_TRABALHISTAS}/`)
      ? HREF_DOCUMENTOS_TRABALHISTAS
      : ADMIN_HOME_PATH

  return (
    <header
      className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-2 rounded-md py-1 pl-1 text-[18px] font-medium hover:opacity-80"
        style={{ color: colors.grayText }}
        onClick={() => router.push(voltarHref)}
        aria-label="Voltar"
      >
        <ArrowLeft size={20} aria-hidden />
        Voltar
      </button>

      <UserProfileDropdown />
    </header>
  )
}
