'use client'

import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import AppLoading from '@/app/components/ui/appLoading'
import PerguntaFieldPersonalizado from '@/app/components/questionario/perguntaFieldPersonalizado'
import PerguntaObrigatoriaSuffix from '@/app/components/questionario/perguntaObrigatoriaSuffix'
import type { AlternativaPersonalizadoOpcao } from '@/app/components/questionario/tipoPerguntasPersonalizado/alternativaPersonalizado'
import { storageKeyForUrl } from '@/app/components/questionario/questionarioRespostaUtils'
import { nextClient } from '@/app/service/nextClient'
import {
  getUserClaimsFromToken,
  initialsFromName,
} from '@/app/service/decodeJwtPayload'
import { privateHomePathForToken } from '@/app/service/auth'
import {
  isTipoPerguntaPersonalizado,
  type TipoPerguntaPersonalizadoId,
} from '@/stores/questionarioPersonalizadoTipos'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'
import type { Questionario } from '@/types/models/questionario'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import { Avatar, toast } from '@heroui/react'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useCookies } from 'react-cookie'

type ResponderQuestionarioPersonalizadoFormProps = {
  urlPersonalizada: string
  userScope?: string | null
}

type PerguntaResposta = {
  id: string
  tipo: TipoPerguntaPersonalizadoId
  titulo: string
  subtitulo: string
  obrigatorio: boolean
  opcoes: AlternativaPersonalizadoOpcao[]
}

type ApiEnvelope<T> = { success?: boolean; data?: T }

function sortAlternativas(list: Alternativa[]): Alternativa[] {
  return [...list].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
}

function mapPergunta(p: Pergunta): PerguntaResposta | null {
  if (!isTipoPerguntaPersonalizado(p.tipo)) return null
  return {
    id: p.id,
    tipo: p.tipo,
    titulo: p.descricao?.trim() || 'Pergunta',
    subtitulo: p.subTitulo?.trim() ?? '',
    obrigatorio: p.obrigatorio === false ? false : true,
    opcoes: sortAlternativas(p.alternativas ?? []).map((a) => ({
      id: a.id,
      descricao: a.descricao,
    })),
  }
}

function respostaPreenchida(
  p: PerguntaResposta,
  answers: Record<string, string | string[]>,
): boolean {
  if (!p.obrigatorio) return true
  const v = answers[p.id]
  if (p.tipo === 'checkbox') {
    return Array.isArray(v) && v.length > 0
  }
  if (p.tipo === 'texto-livre') {
    return typeof v === 'string' && v.trim().length > 0
  }
  return typeof v === 'string' && v.trim().length > 0
}

export default function ResponderQuestionarioPersonalizadoForm({
  urlPersonalizada,
  userScope = null,
}: ResponderQuestionarioPersonalizadoFormProps) {
  const router = useRouter()
  const [cookies] = useCookies(['token'])
  const [userHydrated, setUserHydrated] = useState(false)

  useLayoutEffect(() => {
    setUserHydrated(true)
  }, [])

  const { name: claimName, email: claimEmail } = useMemo(
    () => (userHydrated ? getUserClaimsFromToken(cookies.token) : { name: null, email: null }),
    [userHydrated, cookies.token],
  )

  const homePath = useMemo(
    () => (userHydrated ? privateHomePathForToken(cookies.token) : '/home'),
    [userHydrated, cookies.token],
  )

  const showLoggedUser =
    userHydrated && !!cookies.token?.trim() && (!!claimName?.trim() || !!claimEmail?.trim())

  const displayUserName =
    claimName?.trim() ||
    (claimEmail?.includes('@') ? claimEmail.split('@')[0] : claimEmail)?.trim() ||
    'Usuário'
  const userInitials = userHydrated ? initialsFromName(claimName || displayUserName) : '?'

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [bloqueioMessage, setBloqueioMessage] = useState<string | null>(null)
  const [titulo, setTitulo] = useState('Questionário')
  const [perguntas, setPerguntas] = useState<PerguntaResposta[]>([])
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [finalizing, setFinalizing] = useState(false)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    if (!urlPersonalizada) {
      setLoadError('Link inválido.')
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      setLoadError(null)
      setBloqueioMessage(null)
      try {
        const res = await nextClient<ApiEnvelope<Questionario>>(
          `/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}`,
        )
        if (cancelled) return

        const q = res.data
        if (!q?.id) {
          setLoadError('Questionário não encontrado.')
          setLoading(false)
          return
        }

        setTitulo(q.titulo?.trim() || 'Questionário')

        const situacao = parseQuestionarioSituacao(q.status)
        if (situacao === QuestionarioSituacao.Finalizado || situacao === QuestionarioSituacao.Rascunho) {
          setBloqueioMessage(
            situacao === QuestionarioSituacao.Rascunho
              ? 'Questionário não disponível para respostas.'
              : 'Este questionário foi finalizado e não aceita mais respostas.',
          )
          setPerguntas([])
          setLoading(false)
          return
        }

        const mapped = (q.perguntas ?? [])
          .slice()
          .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
          .map(mapPergunta)
          .filter((p): p is PerguntaResposta => p != null)

        if (mapped.length === 0) {
          setLoadError('Nenhuma pergunta encontrada para este questionário.')
          setPerguntas([])
          setLoading(false)
          return
        }

        setPerguntas(mapped)
        setAnswers({})
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : 'Erro ao carregar o questionário.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [urlPersonalizada])

  async function handleFinalizar() {
    if (finalizing) return

    const faltando = perguntas.filter((p) => !respostaPreenchida(p, answers))
    if (faltando.length > 0) {
      toast.warning('Responda todas as perguntas antes de enviar.')
      return
    }

    const respostas: Array<{ perguntaId: string; alternativaId?: string; valor?: string }> = []
    for (const p of perguntas) {
      const v = answers[p.id]
      if (p.tipo === 'texto-livre') {
        const texto = String(v ?? '').trim()
        if (texto) respostas.push({ perguntaId: p.id, valor: texto })
        continue
      }
      if (p.tipo === 'checkbox') {
        const ids = Array.isArray(v) ? v : []
        for (const alternativaId of ids) {
          respostas.push({ perguntaId: p.id, alternativaId })
        }
        continue
      }
      if (typeof v === 'string' && v.trim()) {
        respostas.push({ perguntaId: p.id, alternativaId: v })
      }
    }

    setFinalizing(true)
    try {
      await nextClient(`/api/envio/finalizar/${encodeURIComponent(urlPersonalizada)}`, {
        method: 'POST',
        body: JSON.stringify({ respostas }),
      })
      try {
        localStorage.removeItem(storageKeyForUrl(urlPersonalizada, userScope))
      } catch {
        // ignore
      }
      setCompleted(true)
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Erro ao finalizar envio.')
    } finally {
      setFinalizing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white">
        <AppLoading text="Carregando questionário..." />
      </div>
    )
  }

  if (loadError || bloqueioMessage) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="max-w-md text-center text-base" style={{ color: colors.grayText }}>
          {bloqueioMessage ?? loadError}
        </p>
        <Link href={homePath} className="text-sm font-medium underline" style={{ color: colors.blue }}>
          Voltar ao início
        </Link>
      </div>
    )
  }

  if (completed) {
    return (
      <div className="flex min-h-dvh flex-col bg-white">
        <header
          className="flex h-14 shrink-0 items-center justify-center border-b bg-white px-4"
          style={{ borderColor: colors.grayLight }}
        >
          <Image
            src="/logoSentiaBlack.png"
            alt="Sentia"
            width={150}
            height={48}
            className="w-[90px] object-contain"
            priority
            onClick={() => router.push(homePath)}
          />
        </header>
        <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 py-8">
          <img className="h-16 w-16" src="/betaProfileMan2.png" alt="" />
          <span className="text-2xl font-bold" style={{ color: colors.black }}>
            Respostas enviadas
          </span>
          <p className="m-0 max-w-md text-center text-lg leading-[1.1]" style={{ color: colors.grayText }}>
            Parabéns, questionário concluído e respostas enviadas com sucesso!
          </p>
          <Button
            text="Voltar ao início"
            onPress={() => router.push(homePath)}
            style={{ backgroundColor: colors.black, color: colors.white }}
            className="mt-2 min-w-[200px] p-3 text-white"
          />
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col" style={{ backgroundColor: colors.white }}>
      <header
        className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b px-3 sm:gap-3 sm:pl-8 sm:pr-6"
        style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
      >
        <button
          type="button"
          onClick={() => router.push(homePath)}
          className="inline-flex cursor-pointer items-center gap-1.5 justify-self-start rounded-md py-1 pl-0.5 text-base font-medium hover:opacity-80 sm:gap-2 sm:pl-1 sm:text-[18px]"
          style={{ color: colors.grayText }}
          aria-label="Voltar"
        >
          <ArrowLeft size={20} className="shrink-0 sm:size-[22px]" aria-hidden />
          Voltar
        </button>
        <Image
          src="/logoSentiaBlack.png"
          alt="Sentia"
          width={150}
          height={48}
          className="w-[80px] object-contain"
          priority
        />
        <span className="hidden sm:block" aria-hidden />
      </header>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto [-webkit-overflow-scrolling:touch]">
        <div className="mx-auto w-full max-w-[1100px] px-4 py-6 sm:px-6 md:px-10 md:py-8">
          <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <h1
              className="min-w-0 text-[24px] font-bold leading-tight sm:text-[28px] md:text-[32px]"
              style={{ color: colors.black }}
            >
              {titulo}
            </h1>
            {showLoggedUser ? (
              <div
                className="flex w-full shrink-0 items-center gap-2.5 sm:w-auto sm:max-w-[min(100%,280px)]"
                aria-label="Usuário logado"
              >
                <Avatar size="sm" className="shrink-0">
                  <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
                    {userInitials}
                  </Avatar.Fallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold" style={{ color: colors.black }}>
                    {displayUserName}
                  </p>
                  {claimEmail?.trim() ? (
                    <p className="truncate text-xs" style={{ color: colors.grayMuted }}>
                      {claimEmail.trim()}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            {perguntas.map((p) => (
              <div
                key={p.id}
                className="rounded-[12px] border bg-white px-5 py-5"
                style={{ borderColor: '#e5e7eb' }}
              >
                <div className="mx-auto w-full max-w-[560px]">
                  <h2 className="text-[18px] font-bold leading-snug" style={{ color: colors.black }}>
                    {p.titulo}
                    <PerguntaObrigatoriaSuffix obrigatorio={p.obrigatorio} />
                  </h2>
                  {p.subtitulo ? (
                    <p className="mt-1 text-[14px] leading-snug" style={{ color: colors.grayMuted }}>
                      {p.subtitulo}
                    </p>
                  ) : null}
                  <PerguntaFieldPersonalizado
                    tipo={p.tipo}
                    opcoes={p.opcoes}
                    perguntaId={p.id}
                    readOnly={false}
                    value={typeof answers[p.id] === 'string' ? (answers[p.id] as string) : ''}
                    values={Array.isArray(answers[p.id]) ? (answers[p.id] as string[]) : []}
                    onChange={(v) => setAnswers((prev) => ({ ...prev, [p.id]: v }))}
                    onChangeValues={(vs) => setAnswers((prev) => ({ ...prev, [p.id]: vs }))}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button
              text={finalizing ? 'Finalizando…' : 'Finalizar'}
              loading={finalizing}
              className="h-[46px] min-w-[140px] text-[15px] font-semibold text-white"
              style={{ backgroundColor: colors.blueButton }}
              onPress={() => void handleFinalizar()}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
