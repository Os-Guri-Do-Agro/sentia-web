'use client'

import ResponderQuestionarioForm from '@/app/components/questionario/responderQuestionarioForm'
import ResponderQuestionarioPersonalizadoForm from '@/app/components/questionario/responderQuestionarioPersonalizadoForm'
import {
  clearQuestionarioClientState,
  normalizeSecoesPayload,
  QUESTIONARIO_FORCE_INTRO_PARAM,
  questionarioStartedSessionKey,
  sortByOrdem,
  storageKeyForUrl,
} from '@/app/components/questionario/questionarioRespostaUtils'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { privateHomePathForToken } from '@/app/service/auth'
import { IconInstagram, IconLinkedIn } from '@/icons/icons'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useCookies } from 'react-cookie'
import Image from 'next/image'

const INTRO_BG = '#84D8FC'

function TelaJaRespondeuQuestionario({ homePath }: { homePath: string }) {
  const router = useRouter()

  return (
    <div className="flex min-h-dvh flex-col bg-[#D8D8D8]">
      <header className="flex h-14 shrink-0 items-center justify-center bg-white px-4 shadow-[0_1px_0_0_rgba(0,0,0,0.06)] ">
        <Image
          src="/logoSentiaBlack.png"
          alt="Sentia"
          width={90}
          height={90}
          className="w-[90px] object-contain"
          priority
          onClick={() => router.push(homePath)}
        />
      </header>
      <main className="flex flex-1 flex-col justify-center px-6 py-12">
        <div className="mx-auto flex w-[380px] max-w-lg flex-col items-start text-start">
          <img className="h-[52px] w-[52px] object-contain sm:h-14 sm:w-14" src="/betaProfileManSad.png" alt="" />
          <p className="mb-6 w-full text-[88px] font-bold leading-none tracking-tight text-white">
            Ops!
          </p>
          <h1 className="mb-3 text-[20px] font-bold leading-snug text-black">
            Ops, parece que você já respondeu este questionário!
          </h1>
          <p className="m-0 max-w-md text-[16px] text-black leading-snug">
            Cada Colaborador pode responder apenas uma vez a cada questionário, aguarde um próximo.
          </p>
        </div>
      </main>
      <footer className="fixed bottom-2 z-10 w-full shrink-0 overflow-hidden bg-transparent px-4">
        <div className="relative mx-auto flex w-full max-w-screen-2xl flex-col items-center">
          <div className="flex items-center gap-6 text-white">
            <a
              href="https://www.instagram.com/sentia.health/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-opacity hover:opacity-80"
              aria-label="Instagram"
            >
              <IconInstagram className="h-7 w-7" />
            </a>
            <a
              href="https://www.linkedin.com/company/wearesentia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-opacity hover:opacity-80"
              aria-label="LinkedIn"
            >
              <IconLinkedIn className="h-7 w-7" />
            </a>
          </div>
          <p
            className="mt-2 max-w-3xl text-center text-white text-sm leading-relaxed font-medium"
          >
            Copyright ©{new Date().getFullYear()} Sentia
          </p>
        </div>
      </footer>
    </div>
  )
}

function TelaBloqueioQuestionario({
  titulo,
  descricao,
  homePath,
}: {
  titulo: string
  descricao: string
  homePath: string
}) {
  const router = useRouter()

  return (
    <div className="flex min-h-dvh flex-col bg-[#D8D8D8]">
      <header className="flex h-14 shrink-0 items-center justify-center bg-white px-4 shadow-[0_1px_0_0_rgba(0,0,0,0.06)]">
        <Image
          src="/logoSentiaBlack.png"
          alt="Sentia"
          width={90}
          height={90}
          className="w-[90px] object-contain"
          priority
          onClick={() => router.push(homePath)}
        />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-[500px] flex-col items-center text-center">
          <img className="h-[72px] w-[72px]" src="/betaProfileManSad.png" alt="" />
          <h1 className="mt-6 text-2xl font-bold leading-snug text-black sm:text-[26px]">{titulo}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed" style={{ color: colors.grayText }}>
            {descricao}
          </p>
        </div>
      </main>
      <footer className="fixed bottom-2 z-10 w-full shrink-0 overflow-hidden bg-transparent px-4">
        <div className="relative mx-auto flex w-full max-w-screen-2xl flex-col items-center">
          <div className="flex items-center gap-6 text-white">
            <a
              href="https://www.instagram.com/sentia.health/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-opacity hover:opacity-80"
              aria-label="Instagram"
            >
              <IconInstagram className="h-7 w-7" />
            </a>
            <a
              href="https://www.linkedin.com/company/wearesentia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-opacity hover:opacity-80"
              aria-label="LinkedIn"
            >
              <IconLinkedIn className="h-7 w-7" />
            </a>
          </div>
          <p
            className="mt-2 max-w-3xl text-center text-white text-sm leading-relaxed font-medium"
          >
            Copyright ©{new Date().getFullYear()} Sentia
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function ResponderQuestionarioPage() {
  const params = useParams()
  const [cookies] = useCookies(['token'])
  const [userHydrated, setUserHydrated] = useState(false)

  useLayoutEffect(() => {
    setUserHydrated(true)
  }, [])

  const homePath = useMemo(
    () => (userHydrated ? privateHomePathForToken(cookies.token) : '/home'),
    [userHydrated, cookies.token],
  )
  const urlPersonalizada = useMemo(
    () =>
      decodeURIComponent(typeof params.urlPersonalizada === 'string' ? params.urlPersonalizada : ''),
    [params.urlPersonalizada],
  )

  const userScope = useMemo(() => {
    const email = getUserClaimsFromToken(cookies.token).email?.trim()
    return email || null
  }, [cookies.token])

  const [forceIntro, setForceIntro] = useState(() => {
    if (typeof window === 'undefined') return false
    return new URLSearchParams(window.location.search).get(QUESTIONARIO_FORCE_INTRO_PARAM) === '1'
  })
  const [verificando, setVerificando] = useState(true)
  const [jaRespondeu, setJaRespondeu] = useState(false)
  const [limiteEnviosAtingido, setLimiteEnviosAtingido] = useState(false)
  const [iniciado, setIniciado] = useState(false)
  const [introTitulo, setIntroTitulo] = useState('Questionário')
  const [introTipo, setIntroTipo] = useState<string | null>(null)
  const limiteToastRef = useRef(false)

  useEffect(() => {
    limiteToastRef.current = false
  }, [urlPersonalizada])

  const startKey = useMemo(
    () => (urlPersonalizada ? questionarioStartedSessionKey(urlPersonalizada, userScope) : ''),
    [urlPersonalizada, userScope],
  )

  useEffect(() => {
    if (typeof window === 'undefined' || !urlPersonalizada) return
    const params = new URLSearchParams(window.location.search)
    if (params.get(QUESTIONARIO_FORCE_INTRO_PARAM) !== '1') return
    clearQuestionarioClientState(urlPersonalizada, userScope)
    params.delete(QUESTIONARIO_FORCE_INTRO_PARAM)
    const nextSearch = params.toString()
    const nextUrl = nextSearch
      ? `${window.location.pathname}?${nextSearch}`
      : window.location.pathname
    window.history.replaceState({}, '', nextUrl)
    setForceIntro(true)
    setIniciado(false)
  }, [urlPersonalizada, userScope])

  useEffect(() => {
    if (!limiteEnviosAtingido || jaRespondeu || verificando) return
    if (limiteToastRef.current) return
    limiteToastRef.current = true
  }, [limiteEnviosAtingido, jaRespondeu, verificando])

  useEffect(() => {
    let cancelled = false

    async function resolveStarted() {
      if (forceIntro) {
        setIniciado(false)
        return
      }
      try {
        const started = sessionStorage.getItem(startKey) === '1'
        const hasProgress = !!localStorage.getItem(storageKeyForUrl(urlPersonalizada, userScope))
        setIniciado(started || hasProgress)
      } catch {
        setIniciado(false)
      }
    }

    async function run() {
      if (!urlPersonalizada || !startKey) {
        if (!cancelled) {
          setJaRespondeu(false)
          setLimiteEnviosAtingido(false)
          setIniciado(false)
          setVerificando(false)
        }
        return
      }

      if (!cancelled) setVerificando(true)

      let tipoFromValidar: string | null = null
      let tituloFromValidar: string | null = null
      let statusFromValidar: string | null = null

      try {
        const resp = await nextClient<{
          success?: boolean
          data?: {
            jaRespondeu?: boolean
            limiteEnviosAtingido?: boolean
            tipo?: string | null
            titulo?: string | null
            status?: string | null
          }
        }>(
          `/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}/validar-questionario`,
        )
        if (cancelled) return
        setJaRespondeu(Boolean(resp?.data?.jaRespondeu))
        setLimiteEnviosAtingido(Boolean(resp?.data?.limiteEnviosAtingido))
        tipoFromValidar =
          typeof resp?.data?.tipo === 'string' ? resp.data.tipo.trim() : null
        tituloFromValidar =
          typeof resp?.data?.titulo === 'string' ? resp.data.titulo.trim() : null
        statusFromValidar =
          typeof resp?.data?.status === 'string' ? resp.data.status.trim() : null

        if (tipoFromValidar) setIntroTipo(tipoFromValidar)
        if (tituloFromValidar) setIntroTitulo(tituloFromValidar)

        if (resp?.data?.jaRespondeu || resp?.data?.limiteEnviosAtingido) {
          setVerificando(false)
          return
        }
      } catch {
        if (cancelled) return
        setJaRespondeu(false)
        setLimiteEnviosAtingido(false)
      }

      const ehPersonalizado = tipoFromValidar === 'PERSONALIZADO'

      // PERSONALIZADO não tem seções: metadados da intro vêm do validar (ou por-url).
      if (ehPersonalizado) {
        if (!tituloFromValidar) {
          try {
            const qResp = await nextClient<{
              success?: boolean
              data?: { titulo?: string; tipo?: string; status?: string }
            }>(`/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}`)
            if (cancelled) return
            const titulo = qResp?.data?.titulo?.trim()
            if (titulo) setIntroTitulo(titulo)
            if (!tipoFromValidar && qResp?.data?.tipo?.trim()) {
              setIntroTipo(qResp.data.tipo.trim())
            }
            statusFromValidar =
              statusFromValidar ??
              (typeof qResp?.data?.status === 'string' ? qResp.data.status.trim() : null)
          } catch {
            if (!cancelled) setIntroTitulo((t) => t || 'Questionário')
          }
        }

        const situacao = parseQuestionarioSituacao(statusFromValidar)
        if (
          situacao === QuestionarioSituacao.Finalizado ||
          situacao === QuestionarioSituacao.Rascunho
        ) {
          setIniciado(true)
          setVerificando(false)
          return
        }

        await resolveStarted()
        if (!cancelled) setVerificando(false)
        return
      }

      // NR1 / demais: intro e status via seções (com fallback de tipo/título no por-url).
      try {
        const raw = await nextClient<unknown>(
          `/api/secao/por-url-questionario/${encodeURIComponent(urlPersonalizada)}`,
        )
        if (cancelled) return

        const list = sortByOrdem(normalizeSecoesPayload(raw))
        const first = list[0]
        const situacaoRaw = first?.questionario?.status ?? statusFromValidar
        const situacao = parseQuestionarioSituacao(situacaoRaw)
        if (
          situacao === QuestionarioSituacao.Finalizado ||
          situacao === QuestionarioSituacao.Rascunho
        ) {
          setIniciado(true)
          setVerificando(false)
          return
        }

        const tituloApi = first?.questionario?.titulo?.trim() || tituloFromValidar
        setIntroTitulo(tituloApi || 'Questionário')

        let tipoApi =
          tipoFromValidar ||
          (typeof first?.questionario?.tipo === 'string'
            ? first.questionario.tipo.trim()
            : null)

        if (!tipoApi) {
          try {
            const qResp = await nextClient<{
              success?: boolean
              data?: { tipo?: string; titulo?: string }
            }>(`/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}`)
            if (!cancelled) {
              const t = qResp?.data?.tipo?.trim()
              if (t) tipoApi = t
              if (!tituloApi && qResp?.data?.titulo?.trim()) {
                setIntroTitulo(qResp.data.titulo.trim())
              }
            }
          } catch {
            // intro segue com o que já temos
          }
        }
        if (!cancelled) setIntroTipo(tipoApi)

        await resolveStarted()
      } catch {
        if (!tipoFromValidar) {
          try {
            const qResp = await nextClient<{
              success?: boolean
              data?: { tipo?: string; titulo?: string }
            }>(`/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}`)
            if (!cancelled) {
              if (qResp?.data?.tipo?.trim()) setIntroTipo(qResp.data.tipo.trim())
              if (qResp?.data?.titulo?.trim()) setIntroTitulo(qResp.data.titulo.trim())
            }
          } catch {
            if (!cancelled) {
              setIntroTitulo((t) => t || 'Questionário')
              setIntroTipo(null)
            }
          }
        }
        await resolveStarted()
      }

      if (!cancelled) setVerificando(false)
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [urlPersonalizada, startKey, userScope, forceIntro])

  if (verificando) {
    return <div className="min-h-dvh bg-white" />
  }

  if (jaRespondeu) {
    return <TelaJaRespondeuQuestionario homePath={homePath} />
  }

  if (limiteEnviosAtingido) {
    return (
      <TelaBloqueioQuestionario
        titulo="Limite de respostas atingido"
        descricao="Este questionário já recebeu o número máximo de respostas previstas. Não é possível enviar novas respostas no momento."
        homePath={homePath}
      />
    )
  }

  if (!iniciado) {
    return (
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-14 shrink-0 items-center justify-center bg-white px-4 shadow-[0_1px_0_0_rgba(0,0,0,0.06)]">
          <Image
            src="/logoSentiaBlack.png"
            alt="Sentia"
            width={150}
            height={48}
            className="w-[90px] object-contain"
            priority
          />
        </header>

        <div
          className="relative flex min-h-[calc(100dvh-3.5rem)] flex-1 flex-col overflow-x-hidden"
          style={{ backgroundColor: INTRO_BG }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 flex items-end justify-end p-3 pb-4 sm:p-4 sm:pb-5"
          >
            <img
              src="/smile.png"
              alt=""
              className="pointer-events-none fixed bottom-0 right-0 z-8 h-auto w-[min(63vw,28rem)] max-w-none translate-x-[18%] translate-y-[18%] select-none sm:w-[min(83vw,41rem)]"
            />
          </div>

          <main className="relative z-10 flex flex-1 flex-col justify-center px-5 py-6 sm:py-8">
            <div className="mx-auto w-full max-w-xl text-white">
              <img
                className="mb-2 size-[56px]"
                src="/betaProfileMan2.png"
                alt=""
              />

              <p className="mb-1.5 text-[20px] font-bold text-white/95">Questionário</p>

              <h1 className="mb-3 text-[28px] font-bold leading-tight tracking-tight sm:mb-4 sm:text-[38px]">
                {introTitulo}
              </h1>

              <div className="mb-4 space-y-2.5 text-base text-black leading-snug sm:text-[18px] sm:leading-[1.1]">
                {introTipo === 'PERSONALIZADO' ||
                introTipo === 'PESQUISA_CLIMA' ||
                introTipo === 'PESQUISA_PULSO' ||
                introTipo === 'ENPS' ? (
                  <>
                    <p>
                      Para tomarmos decisões melhores e mais próximas da realidade de quem faz essa
                      empresa acontecer, precisamos entender como cada um de vocês vive o dia a dia no
                      trabalho.
                    </p>
                    <p>
                      Sua opinião importa. Responda este breve questionário para juntos, construímos um
                      ambiente onde decisões são tomadas com mais contexto e cuidado.
                    </p>
                    <p className="m-0">
                      <span className="font-bold">Todas as respostas são completamente anônimas.</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      A saúde mental dos nossos colaboradores é uma prioridade para nós e{' '}
                      <strong className="font-bold">
                        este questionário é uma forma de vos escutar.
                      </strong>{' '}
                      Para tomarmos decisões melhores e mais humanas, precisamos entender como cada um
                      de vocês se sente no dia a dia.
                    </p>
                    <p>
                      Contamos com a participação de vocês. Juntos, construímos um lugar onde trabalhar
                      bem é também viver mais saudável.
                    </p>
                    <p className="m-0">
                      <span className="font-bold">Todas as respostas são completamente anônimas —</span>
                      sem identificação, sem rastreamento, sem julgamento.
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/privacidade-respostas"
                  className="inline-flex shrink-0 items-center rounded-[8px] bg-white px-4 py-2.5 text-sm font-semibold text-black shadow-sm transition-opacity cursor-pointer hover:opacity-90 sm:px-6 sm:py-3 sm:text-base"
                >
                  Privacidade das respostas
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem(startKey, '1')
                    } catch {
                    }
                    setIniciado(true)
                  }}
                  className="inline-flex shrink-0 items-center gap-2 rounded-[8px] bg-black px-4 py-2.5 text-sm font-semibold cursor-pointer text-white shadow-sm transition-opacity hover:opacity-90 sm:px-6 sm:py-3 sm:text-base"
                >
                  Avançar
                  <ArrowRight className="size-5 shrink-0" aria-hidden />
                </button>
              </div>
            </div>
          </main>

          <footer className="relative z-10 flex shrink-0 flex-col items-center gap-3 px-5 pb-6 pt-2">
            <div className="flex items-center gap-8">
              <Link
                href="https://www.instagram.com/sentia.health/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white transition-opacity hover:opacity-80"
                aria-label="Instagram Sentia"
              >
                <IconInstagram className="h-7 w-7" />
              </Link>
              <Link
                href="https://www.linkedin.com/company/wearesentia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white transition-opacity hover:opacity-80"
                aria-label="LinkedIn Sentia"
              >
                <IconLinkedIn className="h-7 w-7" />
              </Link>
            </div>
            <p className="text-center text-[16px] font-normal leading-snug text-white/90 ">
              Copyright ©{new Date().getFullYear()} Sentia | CNPJ 62.883.126/0001-09
            </p>
          </footer>
        </div>
      </div>
    )
  }

  return introTipo === 'PERSONALIZADO' ? (
    <ResponderQuestionarioPersonalizadoForm
      urlPersonalizada={urlPersonalizada}
      userScope={userScope}
    />
  ) : (
    <ResponderQuestionarioForm
      urlPersonalizada={urlPersonalizada}
      userScope={userScope}
      variant={
        introTipo === 'PESQUISA_CLIMA' ||
        introTipo === 'PESQUISA_PULSO' ||
        introTipo === 'ENPS'
          ? 'template'
          : 'nr1'
      }
      tipoQuestionario={introTipo}
    />
  )
}
