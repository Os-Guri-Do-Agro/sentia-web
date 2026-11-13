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
import type { CentroCusto } from '@/types/models/centro-custo'
import type { Empresa } from '@/types/models/empresa'
import {
  IconeAtualizacoesTrabalhistas,
  IconeConfiguracoes,
  IconeDenuncias,
  IconeDocsExternos,
  IconeExposicao,
  IconeGuiasProduto,
  IconeHome,
  IconeRelatorios,
  IconeSuporte,
  IconeTreinamentos,
} from '@/icons/icons'

type NavIcon = FC<SVGProps<SVGSVGElement>>

type LogoEscopo = {
  logoUrl: string | null
  nomeFantasia: string | null
  razaoSocial: string | null
}

/** Cache em módulo: sobrevive a remount do Sidebar (ex.: rotas sem menu). */
let logoEscopoCache: LogoEscopo | null = null
let logoEscopoCacheKey: string | null = null

function cacheKeyParaEscopo(centroCustoId?: string | null, empresaId?: string | null): string | null {
  if (centroCustoId?.trim()) return `cc:${centroCustoId.trim()}`
  if (empresaId?.trim()) return `emp:${empresaId.trim()}`
  return null
}

const menu: {
  name: string
  href: string
  Icon: NavIcon
  adminOnly?: boolean
  userOnly?: boolean
  canalDenuncias?: boolean
}[] = [
    { name: 'Home', href: '/home', Icon: IconeHome, adminOnly: true },
    { name: 'Home', href: USER_HOME_PATH, Icon: IconeHome, userOnly: true },
    { name: 'Questionários', href: '/questionnaire/list', Icon: IconeRelatorios, adminOnly: true },
    { name: 'Compliance', href: '/compliance', Icon: IconeExposicao, adminOnly: true },
    { name: 'Denúncias', href: '/denuncias', Icon: IconeDenuncias, adminOnly: true, canalDenuncias: true },
    { name: 'Atualizações Trabalhistas', href: '/atualizacoes-trabalhistas', Icon: IconeAtualizacoesTrabalhistas, adminOnly: true },
    { name: 'Treinamentos', href: '/treinamentos', Icon: IconeTreinamentos, adminOnly: true },
    // { name: 'Guias produto', href: '/guias-produto', Icon: IconeGuiasProduto, adminOnly: true },
    // { name: 'Docs externos', href: '/docs-externos', Icon: IconeDocsExternos, adminOnly: true },
    { name: 'Configurações', href: '/settings', Icon: IconeConfiguracoes },
    { name: 'Suporte', href: '/support', Icon: IconeSuporte },
  ]

export default function Sidebar({
  isAdmin,
  acessoCanalDenuncias = false,
}: {
  isAdmin: boolean
  acessoCanalDenuncias?: boolean
}) {
  const pathname = usePathname()
  const [cookies] = useCookies(['token'])
  const { empresaId, centroCustoId } = useMemo(
    () => getUserClaimsFromToken(cookies.token),
    [cookies.token],
  )
  const escopoKey = useMemo(
    () => cacheKeyParaEscopo(centroCustoId, empresaId),
    [centroCustoId, empresaId],
  )
  const [logoEscopo, setLogoEscopoState] = useState<LogoEscopo | null>(() =>
    escopoKey && logoEscopoCacheKey === escopoKey ? logoEscopoCache : null,
  )

  const setLogoEscopo = useCallback(
    (next: LogoEscopo | null) => {
      logoEscopoCache = next
      logoEscopoCacheKey = escopoKey
      setLogoEscopoState(next)
    },
    [escopoKey],
  )

  const carregarLogo = useCallback(async () => {
    try {
      if (centroCustoId) {
        const raw = await nextClient<CentroCusto | { data: CentroCusto }>(
          `/api/centro-custo/${encodeURIComponent(centroCustoId)}`,
        )
        const centro = extrairData(raw)
        const logoCentro = centro.logoUrl?.trim() || null
        const logoEmpresaAninhada = centro.empresa?.logoUrl?.trim() || null

        if (logoCentro || logoEmpresaAninhada) {
          setLogoEscopo({
            logoUrl: logoCentro || logoEmpresaAninhada,
            nomeFantasia:
              centro.nomeFantasia?.trim() ||
              centro.empresa?.nomeFantasia?.trim() ||
              null,
            razaoSocial:
              centro.razaoSocial?.trim() || centro.empresa?.razaoSocial?.trim() || null,
          })
          return
        }

        if (centro.empresaId) {
          try {
            const empRaw = await nextClient<Empresa | { data: Empresa }>(
              `/api/empresa/${encodeURIComponent(centro.empresaId)}`,
            )
            const empresa = extrairData(empRaw)
            setLogoEscopo({
              logoUrl: empresa.logoUrl?.trim() || null,
              nomeFantasia:
                centro.nomeFantasia?.trim() ||
                empresa.nomeFantasia?.trim() ||
                null,
              razaoSocial:
                centro.razaoSocial?.trim() || empresa.razaoSocial?.trim() || null,
            })
            return
          } catch {
            // Sem acesso à empresa ou falha — cai no fallback do centro
          }
        }

        setLogoEscopo({
          logoUrl: null,
          nomeFantasia: centro.nomeFantasia?.trim() || null,
          razaoSocial: centro.razaoSocial?.trim() || null,
        })
        return
      }
      if (empresaId) {
        const raw = await nextClient<Empresa | { data: Empresa }>(
          `/api/empresa/${encodeURIComponent(empresaId)}`,
        )
        const empresa = extrairData(raw)
        setLogoEscopo({
          logoUrl: empresa.logoUrl?.trim() || null,
          nomeFantasia: empresa.nomeFantasia?.trim() || null,
          razaoSocial: empresa.razaoSocial?.trim() || null,
        })
        return
      }
      setLogoEscopo(null)
    } catch {
      // Mantém o que já está na tela se o refetch falhar
    }
  }, [centroCustoId, empresaId, setLogoEscopo])

  useEffect(() => {
    void carregarLogo()
  }, [carregarLogo])

  const visibleMenu = menu.filter((item) => {
    if (item.adminOnly && !isAdmin) return false
    if (item.userOnly && isAdmin) return false
    if (item.canalDenuncias && !acessoCanalDenuncias) return false
    return true
  })

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 w-64 flex flex-col justify-between border-r"
      style={{ backgroundColor: colors.white }}
    >

      <div className="w-full min-w-0">
        <div className="flex min-w-0 items-center gap-3 p-6">
          <EmpresaLogoAvatar
            logoUrl={logoEscopo?.logoUrl}
            nomeFantasia={logoEscopo?.nomeFantasia ?? (!logoEscopo ? 'Sentia' : null)}
            razaoSocial={logoEscopo?.razaoSocial}
            className="h-10 w-10 shrink-0 text-[0.5em]"
            fallbackBg={colors.purple}
            onLogoError={() => {
              void carregarLogo()
            }}
          />
          <div className="min-w-0 flex-1">
            <p
              className="min-w-0 truncate text-sm font-bold leading-tight"
              style={{ color: colors.black }}
              title={
                logoEscopo?.nomeFantasia?.trim() ||
                logoEscopo?.razaoSocial?.trim() ||
                undefined
              }
            >
              {logoEscopo?.nomeFantasia?.trim() ||
                logoEscopo?.razaoSocial?.trim() ||
                'Sentia'}
            </p>
          </div>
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
