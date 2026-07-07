'use client'

import { usePathname } from 'next/navigation'
import Appbar from '@/app/components/layout/appBar'
import LaudoRelatorioHeader from '@/app/components/layout/laudoRelatorioHeader'
import BackOnlyHeader from '@/app/components/layout/backOnlyHeader'
import LaudoSimpleHeader from '@/app/components/layout/laudoSimpleHeader'
import RelatorioInsightsComentariosHeader from '@/app/components/layout/relatorioInsightsComentariosHeader'
import InsightsDreHeader from '@/app/components/layout/insightsDreHeader'
import PrivateRoleGuard from '@/app/components/auth/privateRoleGuard'
import ProfileSetupModals from '@/app/components/auth/profileSetupModals'
import Sidebar from '@/app/components/layout/sideBar'

const PATHS_WITHOUT_SIDEBAR: readonly string[] = [
  '/relatorio',
  '/insights-dre',
  '/questionnaire/new/modelo',
  '/questionnaire/new/preview',
]

const PATHS_LAUDO_RELATORIO_HEADER: readonly string[] = ['/relatorio']

const RELATORIO_COMPLETAR_PATH =
  /^\/relatorio\/[^/]+\/(completar-dados|completar-assinaturas)\/?$/

const RELATORIO_INSIGHTS_COMENTARIOS_PATH =
  /^\/relatorio\/[^/]+\/insights\/comentarios\/?$/

function isRelatorioCompletarPath(pathname: string | null): boolean {
  if (!pathname) return false
  return RELATORIO_COMPLETAR_PATH.test(pathname)
}

function isQuestionnaireModeloPath(pathname: string | null): boolean {
  return pathname === '/questionnaire/new/modelo' || pathname === '/questionnaire/new/preview'
}

function isLaudoSimpleHeaderPath(pathname: string | null): boolean {
  if (!pathname) return false
  return isRelatorioCompletarPath(pathname)
}

function isRelatorioInsightsComentariosPath(pathname: string | null): boolean {
  if (!pathname) return false
  return RELATORIO_INSIGHTS_COMENTARIOS_PATH.test(pathname)
}

function isInsightsDrePath(pathname: string | null): boolean {
  if (!pathname) return false
  return pathname === '/insights-dre' || pathname.startsWith('/insights-dre/')
}

function isLaudoRelatorioTabsPath(pathname: string | null): boolean {
  if (!pathname) return false
  if (isLaudoSimpleHeaderPath(pathname)) return false
  if (isRelatorioInsightsComentariosPath(pathname)) return false
  if (isInsightsDrePath(pathname)) return false
  return PATHS_LAUDO_RELATORIO_HEADER.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

function shouldHideSidebar(pathname: string | null): boolean {
  if (!pathname) return false
  if (
    PATHS_WITHOUT_SIDEBAR.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    return true
  }
  if (/^\/relatorio\/[^/]+$/.test(pathname)) return true
  if (isRelatorioCompletarPath(pathname)) return true
  return false
}

export default function PrivateAreaShell({
  children,
  isAdmin,
}: {
  children: React.ReactNode
  isAdmin: boolean
}) {
  const pathname = usePathname()
  const noSidebar = shouldHideSidebar(pathname)
  const questionnaireModeloHeader = isQuestionnaireModeloPath(pathname)
  const laudoSimpleHeader = isLaudoSimpleHeaderPath(pathname)
  const relatorioInsightsComentariosHeader = isRelatorioInsightsComentariosPath(pathname)
  const insightsDreHeader = isInsightsDrePath(pathname)
  const laudoRelatorioHeader = isLaudoRelatorioTabsPath(pathname)

  const topBar = questionnaireModeloHeader ? (
    <BackOnlyHeader />
  ) : laudoSimpleHeader ? (
    <LaudoSimpleHeader />
  ) : relatorioInsightsComentariosHeader ? (
    <RelatorioInsightsComentariosHeader />
  ) : insightsDreHeader ? (
    <InsightsDreHeader />
  ) : laudoRelatorioHeader ? (
    <LaudoRelatorioHeader />
  ) : (
    <Appbar />
  )

  return (
    <div className="private-area-shell h-screen overflow-hidden">
      <PrivateRoleGuard />
      <ProfileSetupModals />
      {noSidebar ? (
        <div className="flex h-full min-h-0 flex-col">
          <div data-pdf-chrome>{topBar}</div>
          <main className="scrollbar-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-white">
            {children}
          </main>
        </div>
      ) : (
        <>
          <div data-pdf-chrome>
            <Sidebar isAdmin={isAdmin} />
          </div>
          <div className="ml-64 flex h-full min-h-0 flex-col">
            <div data-pdf-chrome>{topBar}</div>
            <main className="scrollbar-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-white">
              {children}
            </main>
          </div>
        </>
      )}
    </div>
  )
}
