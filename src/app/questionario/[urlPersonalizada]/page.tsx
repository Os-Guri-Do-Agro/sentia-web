'use client'

import ResponderQuestionarioForm from '@/app/components/questionario/responderQuestionarioForm'
import { storageKeyForUrl } from '@/app/components/questionario/questionarioRespostaUtils'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { toast } from '@heroui/react'
import { ArrowRight } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

function TelaBloqueioQuestionario({
  titulo,
  descricao,
}: {
  titulo: string
  descricao: string
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header
        className="flex h-14 shrink-0 items-center justify-center border-b bg-white px-4"
        style={{ borderColor: colors.grayLight }}
      >
        <span className="text-lg font-bold tracking-tight" style={{ color: colors.black }}>
          Sentia.
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-[500px] flex-col items-center text-center">
          <img className="h-[72px] w-[72px]" src="/betaProfile.png" alt="" />
          <h1 className="mt-6 text-2xl font-bold leading-snug text-black sm:text-[26px]">{titulo}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed" style={{ color: colors.grayText }}>
            {descricao}
          </p>
        </div>
      </main>
    </div>
  )
}

export default function ResponderQuestionarioPage() {
  const params = useParams()
  const urlPersonalizada = useMemo(
    () =>
      decodeURIComponent(typeof params.urlPersonalizada === 'string' ? params.urlPersonalizada : ''),
    [params.urlPersonalizada],
  )

  const [verificando, setVerificando] = useState(true)
  const [jaRespondeu, setJaRespondeu] = useState(false)
  const [limiteEnviosAtingido, setLimiteEnviosAtingido] = useState(false)
  const [iniciado, setIniciado] = useState(false)
  const limiteToastRef = useRef(false)

  useEffect(() => {
    limiteToastRef.current = false
  }, [urlPersonalizada])

  const startKey = useMemo(
    () => (urlPersonalizada ? `sentia-questionario-started:${urlPersonalizada}` : ''),
    [urlPersonalizada],
  )

  useEffect(() => {
    if (!limiteEnviosAtingido || jaRespondeu || verificando) return
    if (limiteToastRef.current) return
    limiteToastRef.current = true
  }, [limiteEnviosAtingido, jaRespondeu, verificando])

  useEffect(() => {
    let cancelled = false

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

      try {
        const resp = await nextClient<any>(
          `/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}/validar-questionario`,
        )
        if (cancelled) return
        setJaRespondeu(resp?.data?.jaRespondeu)
        setLimiteEnviosAtingido(resp?.data?.limiteEnviosAtingido)
        if (resp?.data?.jaRespondeu || resp?.data?.limiteEnviosAtingido) {
          setVerificando(false)
          return
        }
      } catch {
        if (cancelled) return
        setJaRespondeu(false)
        setLimiteEnviosAtingido(false)
      }

      if (cancelled) return

      try {
        const started = sessionStorage.getItem(startKey) === '1'
        const hasProgress = !!localStorage.getItem(storageKeyForUrl(urlPersonalizada))
        setIniciado(started || hasProgress)
      } catch {
        setIniciado(false)
      }

      setVerificando(false)
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [urlPersonalizada, startKey])

  if (verificando) {
    return <div className="min-h-dvh bg-white" />
  }

  if (jaRespondeu) {
    return (
      <TelaBloqueioQuestionario
        titulo="Ops, parece que você já respondeu"
        descricao="Cada colaborador pode apenas responder uma vez a cada questionário, aguarde um próximo."
      />
    )
  }

  if (limiteEnviosAtingido) {
    return (
      <TelaBloqueioQuestionario
        titulo="Limite de respostas atingido"
        descricao="Este questionário já recebeu o número máximo de respostas previstas. Não é possível enviar novas respostas no momento."
      />
    )
  }

  if (!iniciado) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#F5F5F5]">
        <header
          className="flex h-14 shrink-0 items-center justify-center border-b bg-white px-4"
          style={{ borderColor: colors.grayLight }}
        >
          <span className="text-lg font-bold tracking-tight" style={{ color: colors.black }}>
            Sentia.
          </span>
        </header>
        <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
          <div className="w-[500px]">
            <div className="mb-3 flex justify-start">
              <img className="h-[72px] w-[72px]" src="/betaProfile.png" alt="" />
            </div>
            <h1 className="text-2xl font-bold leading-snug text-black sm:text-[26px]">
              Olá, somos a <span style={{ color: colors.pink }}>Sentia</span>.
            </h1>
            <p className="text-2xl font-bold leading-snug text-black sm:text-[26px]">
              Uma plataforma especializada em adequação das empresas à normativa do Governo do Brasil NR-1.
            </p>
            <p className="mt-6 text-base leading-relaxed" style={{ color: colors.grayText }}>
              Você estará prestes a acessar um questionário relacionado à NR-1. Participar desse questionário é
              fundamental, pois ajuda a identificar possíveis melhorias na empresa e garante um ambiente mais seguro
              para todos. Sua participação traz muitos benefícios, como o fortalecimento da nossa cultura de
              segurança, prevenção de acidentes e melhoria contínua do ambiente de trabalho para todos!
            </p>
            <p className="text-base font-bold text-black">*Suas respostas são 100% anônimas 👍</p>
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.setItem(startKey, '1')
                } catch {
                  // ignore storage access errors
                }
                setIniciado(true)
              }}
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:cursor-pointer hover:opacity-90"
            >
              Avançar
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </button>
          </div>
        </main>
      </div>
    )
  }

  return <ResponderQuestionarioForm urlPersonalizada={urlPersonalizada} />
}
