'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'
import { ADMIN_HOME_PATH } from '@/app/service/auth'
import { homeAbaHref } from '@/app/(private)/home/constants'
import {
  HREF_DOCUMENTOS_TRABALHISTAS,
  HREF_INSIGHTS_RISCOS,
  HREF_TRANSPARENCIA_SALARIAL,
  type InsightsDreAbaId,
} from '@/app/(private)/compliance/constants'

function abaPlanosFromPathname(pathname: string | null): InsightsDreAbaId | null {
  if (!pathname) return null
  if (pathname.includes('/documentos-trabalhistas/planos')) return 'documentos-trabalhistas'
  if (pathname.includes('/transparencia-salarial/planos')) return 'transparencia-salarial'
  if (pathname.includes('/insights-riscos/planos')) return 'insights-riscos'
  return null
}

function destinoVoltarAba(aba: InsightsDreAbaId): string {
  if (aba === 'documentos-trabalhistas') return HREF_DOCUMENTOS_TRABALHISTAS
  if (aba === 'transparencia-salarial') return HREF_TRANSPARENCIA_SALARIAL
  if (aba === 'insights-riscos') return HREF_INSIGHTS_RISCOS
  return ADMIN_HOME_PATH
}

function isRelatorioCompliancePath(pathname: string | null): boolean {
  if (!pathname) return false
  return pathname === '/relatorios' || pathname.startsWith('/relatorios/')
}

export default function InsightsDreHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const abaPlanos = abaPlanosFromPathname(pathname)
  const relatorioCompliance = isRelatorioCompliancePath(pathname)

  function handleVoltar() {
    if (abaPlanos) {
      window.location.assign(destinoVoltarAba(abaPlanos))
      return
    }
    if (relatorioCompliance) {
      router.push(homeAbaHref('painel'))
      return
    }
    router.push(ADMIN_HOME_PATH)
  }

  return (
    <header
      className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-2 rounded-md py-1 pl-1 text-[18px] font-medium hover:opacity-80"
        style={{ color: colors.grayText }}
        onClick={handleVoltar}
        aria-label="Voltar"
      >
        <ArrowLeft size={20} aria-hidden />
        Voltar
      </button>

      <UserProfileDropdown />
    </header>
  )
}
