'use client'

import { usePathname } from 'next/navigation'
import Appbar from '@/app/components/layout/appBar'
import LaudoRelatorioHeader from '@/app/components/layout/laudoRelatorioHeader'
import LaudoSimpleHeader from '@/app/components/layout/laudoSimpleHeader'
import PrivateRoleGuard from '@/app/components/auth/privateRoleGuard'
import Sidebar from '@/app/components/layout/sideBar'

const PATHS_WITHOUT_SIDEBAR: readonly string[] = ['/relatorio/laudo']

const PATHS_LAUDO_RELATORIO_HEADER: readonly string[] = ['/relatorio/laudo']

const PATHS_LAUDO_SIMPLE_HEADER: readonly string[] = [
  '/relatorio/laudo/completar-dados',
  '/relatorio/laudo/completar-assinaturas',
]

function isLaudoSimpleHeaderPath(pathname: string | null): boolean {
  if (!pathname) return false
  return PATHS_LAUDO_SIMPLE_HEADER.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

function isLaudoRelatorioTabsPath(pathname: string | null): boolean {
  if (!pathname) return false
  if (isLaudoSimpleHeaderPath(pathname)) return false
  return PATHS_LAUDO_RELATORIO_HEADER.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

function shouldHideSidebar(pathname: string | null): boolean {
  if (!pathname) return false
  return PATHS_WITHOUT_SIDEBAR.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export default function PrivateAreaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const noSidebar = shouldHideSidebar(pathname)
  const laudoSimpleHeader = isLaudoSimpleHeaderPath(pathname)
  const laudoRelatorioHeader = isLaudoRelatorioTabsPath(pathname)

  const topBar = laudoSimpleHeader ? (
    <LaudoSimpleHeader />
  ) : laudoRelatorioHeader ? (
    <LaudoRelatorioHeader />
  ) : (
    <Appbar />
  )

  return (
    <div className="h-screen overflow-hidden">
      <PrivateRoleGuard />
      {noSidebar ? (
        <div className="flex h-full min-h-0 flex-col">
          {topBar}
          <main className="min-h-0 flex-1 overflow-y-auto bg-white">{children}</main>
        </div>
      ) : (
        <>
          <Sidebar />
          <div className="ml-64 flex h-full min-h-0 flex-col">
            {topBar}
            <main className="min-h-0 flex-1 overflow-y-auto bg-white">{children}</main>
          </div>
        </>
      )}
    </div>
  )
}
