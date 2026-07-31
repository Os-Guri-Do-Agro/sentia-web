'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState, type FC, type SVGProps } from 'react'
import { useCookies } from 'react-cookie'
import { colors } from '@/app/colors'
import EmpresaLogoAvatar from '@/app/components/ui/empresaLogoAvatar'
import { USER_HOME_PATH } from '@/app/service/auth'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { nextClient } from '@/app/service/nextClient'
import { extrairData } from '@/utils/extrairData'
import type { Empresa } from '@/types/models/empresa'
import {
  IconeConfiguracoes,
  IconeGuiasProduto,
  IconeHome,
  IconeInsightsDRE,
  IconeRelatorios,
  IconeSuporte,
} from '@/icons/icons'

type NavIcon = FC<SVGProps<SVGSVGElement>>

const menu: {
  name: string
  href: string
  Icon: NavIcon
  adminOnly?: boolean
  userOnly?: boolean
}[] = [
  { name: 'Home', href: '/home', Icon: IconeHome, adminOnly: true },
  { name: 'Home', href: USER_HOME_PATH, Icon: IconeHome, userOnly: true },
  { name: 'Relatórios', href: '/questionnaire/list', Icon: IconeRelatorios, adminOnly: true },
  { name: 'Insights DRE', href: '/insights-dre', Icon: IconeInsightsDRE, adminOnly: true },
  { name: 'Guias produto', href: '/guias-produto', Icon: IconeGuiasProduto, adminOnly: true },
  { name: 'Configurações', href: '/settings', Icon: IconeConfiguracoes },
  { name: 'Suporte', href: '/support', Icon: IconeSuporte },
]

export default function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname()
  const [cookies] = useCookies(['token'])
  const empresaId = useMemo(
    () => getUserClaimsFromToken(cookies.token).empresaId,
    [cookies.token],
  )
  const [empresa, setEmpresa] = useState<Empresa | null>(null)

  const carregarEmpresa = useCallback(async () => {
    if (!empresaId) {
      setEmpresa(null)
      return
    }
    try {
      const raw = await nextClient<Empresa | { data: Empresa }>(
        `/api/empresa/${encodeURIComponent(empresaId)}`,
      )
      setEmpresa(extrairData(raw))
    } catch {
      setEmpresa(null)
    }
  }, [empresaId])

  useEffect(() => {
    void carregarEmpresa()
  }, [carregarEmpresa])

  const visibleMenu = menu.filter((item) => {
    if (item.adminOnly && !isAdmin) return false
    if (item.userOnly && isAdmin) return false
    return true
  })

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 w-64 flex flex-col justify-between border-r"
      style={{ backgroundColor: colors.white }}
    >

      <div className="w-full min-w-0">
        <div className="p-6">
          <EmpresaLogoAvatar
            logoUrl={empresa?.logoUrl}
            nomeFantasia={empresa?.nomeFantasia ?? (!empresa ? 'Sentia' : null)}
            razaoSocial={empresa?.razaoSocial}
            className="h-10 w-10 text-[0.5em]"
            fallbackBg={colors.purple}
            onLogoError={() => {
              void carregarEmpresa()
            }}
          />
        </div>

        <nav className="flex w-full min-w-0 flex-col">
          {visibleMenu.map((item) => {
            const active = pathname === item.href
            const Icon = item.Icon

            return (
              <Link key={item.href} href={item.href} className="block w-full min-w-0">
                <div
                  className={`flex w-full min-w-0 items-center gap-3 py-3 pl-6 pr-6 transition-colors
                  ${active ? '' : 'hover:bg-[#F5F5F5] hover:text-black'}`}
                  style={{
                    backgroundColor: active ? '#F5F5F5' : undefined,
                    color: colors.black 
                  }}
                >
                  <Icon className="shrink-0" aria-hidden />
                  <span className="text-md font-bold">{item.name}</span>
                </div>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-6 text-xs flex items-center gap-2" style={{ color: colors.grayMuted }}>
        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[5px]" style={{ backgroundColor: colors.grayMuted, color: colors.white }}>
          SENTIA
        </div>
        <span suppressHydrationWarning>© {new Date().getFullYear()} Sentia</span>
      </div>
    </aside>
  )
}
