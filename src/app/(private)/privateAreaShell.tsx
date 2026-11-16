'use client'

import { usePathname, useRouter } from 'next/navigation'
import Appbar from '@/app/components/layout/appBar'
import LaudoRelatorioHeader from '@/app/components/layout/laudoRelatorioHeader'
import BackOnlyHeader from '@/app/components/layout/backOnlyHeader'
import PreviaQuestionarioPersonalizadoHeader from '@/app/components/layout/previaQuestionarioPersonalizadoHeader'
import LaudoSimpleHeader from '@/app/components/layout/laudoSimpleHeader'
import RelatorioInsightsComentariosHeader from '@/app/components/layout/relatorioInsightsComentariosHeader'
import RelatorioPersonalizadoHeader from '@/app/components/layout/relatorioPersonalizadoHeader'
import InsightsDreHeader from '@/app/components/layout/insightsDreHeader'
import PlanoAcaoDetalheHeader from '@/app/components/layout/planoAcaoDetalheHeader'
import PrivateRoleGuard from '@/app/components/auth/privateRoleGuard'
import { isPlanoAcaoDetalhePath } from '@/app/components/plano-acao/planoAcaoPaths'
import ProfileSetupModals from '@/app/components/auth/profileSetupModals'
import Sidebar from '@/app/components/layout/sideBar'
import { ADMIN_HOME_PATH } from '@/app/service/auth'
import { PrivateAreaProvider } from './privateAreaContext'

const PATHS_WITHOUT_SIDEBAR: readonly string[] = [
  '/relatorio',
  '/relatorios',
  '/compliance',
  '/treinamentos',
  '/denuncias',
  '/atualizacoes-trabalhistas',
  '/questionnaire/new/modelo',
  '/questionnaire/new/preview',
  '/questionnaire/new/personalizado/criar',
  '/questionnaire/new/template',
]

const PATHS_LAUDO_RELATORIO_HEADER: readonly string[] = ['/relatorio']

const RELATORIO_COMPLETAR_PATH =
  /^\/relatorio\/[^/]+\/(completar-dados|completar-assinaturas)\/?$/

const RELATORIO_INSIGHTS_COMENTARIOS_PATH =
  /^\/relatorio\/[^/]+\/insights\/comentarios\/?$/

const RELATORIO_PERSONALIZADO_PATH = /^\/relatorio\/[^/]+\/personalizado\/?$/

function isRelatorioCompletarPath(pathname: string | null): boolean {
  if (!pathname) return false
  return RELATORIO_COMPLETAR_PATH.test(pathname)
}

function isRelatorioPersonalizadoPath(pathname: string | null): boolean {
  if (!pathname) return false
  return RELATORIO_PERSONALIZADO_PATH.test(pathname)
}

function isQuestionnaireModeloPath(pathname: string | null): boolean {
  return pathname === '/questionnaire/new/modelo' || pathname === '/questionnaire/new/preview'
}

function isPersonalizadoCriarPath(pathname: string | null): boolean {
  return pathname === '/questionnaire/new/personalizado/criar'
}

function isTemplatePreviaPath(pathname: string | null): boolean {
  if (!pathname) return false
  return pathname === '/questionnaire/new/template' || pathname.startsWith('/questionnaire/new/template/')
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
  if (isPlanoAcaoDetalhePath(pathname)) return false
  return (
    pathname === '/compliance' ||
    pathname.startsWith('/compliance/') ||
    pathname === '/relatorios' ||
    pathname.startsWith('/relatorios/')
  )
}

function isLaudoRelatorioTabsPath(pathname: string | null): boolean {
  if (!pathname) return false
  if (isLaudoSimpleHeaderPath(pathname)) return false
  if (isRelatorioInsightsComentariosPath(pathname)) return false
  if (isRelatorioPersonalizadoPath(pathname)) return false
  if (isInsightsDrePath(pathname)) return false
  if (isPlanoAcaoDetalhePath(pathname)) return false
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

function voltarDenuncias(pathname: string | null, router: ReturnType<typeof useRouter>) {
  if (pathname && /^\/denuncias\/[^/]+\/?$/.test(pathname)) {
    router.push('/denuncias?aba=denuncias')
    return
  }
  if (pathname === '/denuncias' && typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    if (params.get('emissao') === '1') {
      params.delete('emissao')
      params.set('aba', 'relatorios')
      router.push(`/denuncias?${params.toString()}`)
      return
    }
  }
  router.push(ADMIN_HOME_PATH)
}

export default function PrivateAreaShell({
  children,
  isAdmin,
  acessoCanalDenuncias = false,
}: {
  children: React.ReactNode
  isAdmin: boolean
  acessoCanalDenuncias?: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const noSidebar = shouldHideSidebar(pathname)
  const personalizadoCriarHeader = isPersonalizadoCriarPath(pathname)
  const templatePreviaHeader = isTemplatePreviaPath(pathname)
  const questionnaireModeloHeader = isQuestionnaireModeloPath(pathname)
  const laudoSimpleHeader = isLaudoSimpleHeaderPath(pathname)
  const relatorioInsightsComentariosHeader = isRelatorioInsightsComentariosPath(pathname)
  const relatorioPersonalizadoHeader = isRelatorioPersonalizadoPath(pathname)
  const insightsDreHeader = isInsightsDrePath(pathname)
  const laudoRelatorioHeader = isLaudoRelatorioTabsPath(pathname)
  const planoAcaoDetalheHeader = isPlanoAcaoDetalhePath(pathname)
  const treinamentosListHeader = pathname === '/treinamentos'
  const treinamentosCertificadoPath = Boolean(
    pathname && /^\/treinamentos\/[^/]+\/certificado\/?$/.test(pathname),
  )
  const denunciaDetalhe = Boolean(pathname && /^\/denuncias\/[^/]+\/?$/.test(pathname))
  const denunciaPainel = pathname === '/denuncias'
  const atualizacoesTrabalhistasPath = Boolean(
    pathname === '/atualizacoes-trabalhistas' ||
      pathname?.startsWith('/atualizacoes-trabalhistas/'),
  )
  const treinamentosFlowPath = Boolean(
    pathname?.startsWith('/treinamentos/') &&
      pathname !== '/treinamentos' &&
      !treinamentosCertificadoPath,
  )

  const topBar = personalizadoCriarHeader ? (
    <PreviaQuestionarioPersonalizadoHeader />
  ) : templatePreviaHeader ? (
    <BackOnlyHeader
      title="Prévia do questionário"
      onBack={() => router.push('/questionnaire/new/personalizado')}
    />
  ) : questionnaireModeloHeader ? (
    <BackOnlyHeader />
  ) : laudoSimpleHeader ? (
    <LaudoSimpleHeader />
  ) : relatorioInsightsComentariosHeader ? (
    <RelatorioInsightsComentariosHeader />
  ) : relatorioPersonalizadoHeader ? (
    <RelatorioPersonalizadoHeader />
  ) : planoAcaoDetalheHeader ? (
    <PlanoAcaoDetalheHeader />
  ) : insightsDreHeader ? (
    <InsightsDreHeader />
  ) : laudoRelatorioHeader ? (
    <LaudoRelatorioHeader />
  ) : denunciaDetalhe ? (
    <BackOnlyHeader trailingSlot onBack={() => voltarDenuncias(pathname, router)} />
  ) : denunciaPainel ? (
    <BackOnlyHeader showProfile onBack={() => voltarDenuncias(pathname, router)} />
  ) : treinamentosListHeader ? (
    <BackOnlyHeader showProfile onBack={() => router.push(ADMIN_HOME_PATH)} />
  ) : atualizacoesTrabalhistasPath ? (
    <BackOnlyHeader showProfile onBack={() => router.push(ADMIN_HOME_PATH)} />
  ) : treinamentosCertificadoPath ? (
    <BackOnlyHeader
      showProfile
      onBack={() => {
        const match = pathname?.match(/^\/treinamentos\/([^/]+)\/certificado/)
        const treinamentoId = match?.[1]
        if (treinamentoId) {
          router.push(`/treinamentos/${encodeURIComponent(treinamentoId)}`)
        } else {
          router.push('/treinamentos?aba=meus-treinamentos')
        }
      }}
    />
  ) : treinamentosFlowPath ? null : (
    <Appbar />
  )

  return (
    <PrivateAreaProvider isAdmin={isAdmin} acessoCanalDenuncias={acessoCanalDenuncias}>
      <div className="private-area-shell h-screen overflow-hidden">
        <PrivateRoleGuard />
        <ProfileSetupModals />
        {/* Mantém o Sidebar montado (só oculta) para não perder logo/estado ao ir a rotas sem menu. */}
        <div data-pdf-chrome className={noSidebar ? 'hidden' : undefined}>
          <Sidebar isAdmin={isAdmin} acessoCanalDenuncias={acessoCanalDenuncias} />
        </div>
        <div className={`${noSidebar ? '' : 'ml-64 '}flex h-full min-h-0 flex-col`}>
          <div data-pdf-chrome>{topBar}</div>
          <main
            className={`scrollbar-thin min-h-0 flex-1 overflow-x-hidden ${
              treinamentosCertificadoPath
                ? 'overflow-hidden bg-[#EBEBEB]'
                : 'overflow-y-auto bg-white'
            }`}
          >
            {children}
          </main>
        </div>
      </div>
    </PrivateAreaProvider>
  )
}
