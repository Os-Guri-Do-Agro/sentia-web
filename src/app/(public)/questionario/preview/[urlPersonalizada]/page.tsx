'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { nextClient } from '@/app/service/nextClient'
import { colors } from '@/app/colors'
import { ArrowLeft, Clock } from 'lucide-react'
import { Avatar, toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { getUserClaimsFromToken, initialsFromName } from '@/app/service/decodeJwtPayload'
import type { Secao } from '@/types/models/secao'
import type { Pergunta } from '@/types/models/pergunta'
import { sortAlternativas, sortByOrdem } from '@/app/components/questionario/questionarioRespostaUtils'
import PerguntaTextarea from '@/app/components/questionario/tipoPerguntas/perguntaTextarea'
import PerguntaRadio from '@/app/components/questionario/tipoPerguntas/perguntaRadio'
import PerguntaSentimentoHoje from '@/app/components/questionario/tipoPerguntas/perguntaSentimentoHoje'
import Button from '@/app/components/ui/appButton'
import Image from 'next/image'

const DRAFT_STORAGE_KEY = 'sentia:questionnaire:new:draft'

type QuestionarioPreviewPayload = {
  id?: string
  titulo?: string
  questionario?: { titulo?: string }
  secoes?: Secao[]
  secaos?: Secao[]
  data?: {
    id?: string
    titulo?: string
    questionario?: { titulo?: string }
    secoes?: Secao[]
    secaos?: Secao[]
  }
}

function sanitizeSvg(svg: string) {
  return svg
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

function normalizeSvgMarkup(svg: string) {
  return sanitizeSvg(svg)
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .trim()
}

function normalizeTipo(tipo: string | null | undefined): string {
  return String(tipo ?? '').trim().toLowerCase().replace(/[\s_-]/g, '')
}

function renderPerguntaPreview(pergunta: Pergunta, singleQuestionInSection = false) {
  const tipo = normalizeTipo(pergunta.tipo)
  const alternativas = sortAlternativas(pergunta.alternativas ?? [])

  switch (tipo) {
    case 'textarea':
    case 'text':
    case 'sugestao':
      return (
        <PerguntaTextarea
          pergunta={pergunta}
          value=""
          onChange={() => { }}
          centered={singleQuestionInSection}
          readOnly
          placeholder="Campo de texto (somente visualização)"
        />
      )
    case 'sentimentohoje':
      return (
        <PerguntaSentimentoHoje
          pergunta={pergunta}
          alternativas={alternativas}
          value=""
          onChange={() => { }}
          centered={singleQuestionInSection}
          readOnly
        />
      )
    case 'radio':
    case 'departamento':
    default:
      return (
        <PerguntaRadio
          pergunta={pergunta}
          alternativas={alternativas}
          value=""
          onChange={() => { }}
          centered={singleQuestionInSection}
          readOnly
        />
      )
  }
}

function normalizePreviewPayload(raw: unknown): { id: string | null; titulo: string; secoes: Secao[] } {
  const p = (raw ?? {}) as QuestionarioPreviewPayload
  const root = (p.data ?? p) as QuestionarioPreviewPayload['data'] & QuestionarioPreviewPayload
  const id = typeof root.id === 'string' && root.id.trim() ? root.id.trim() : null
  const secoesRaw = Array.isArray(root.secaos)
    ? root.secaos
    : Array.isArray(root.secoes)
      ? root.secoes
      : []
  const secoes = sortByOrdem(secoesRaw)
  const titulo =
    root.titulo?.trim() ||
    root.questionario?.titulo?.trim() ||
    secoes[0]?.questionario?.titulo?.trim() ||
    'Prévia questionário'
  return { id, titulo, secoes }
}

export default function QuestionarioPreviewPage() {
  const params = useParams()
  const router = useRouter()
  const [cookies] = useCookies(['token'])
  const [titulo, setTitulo] = useState('Prévia questionário')
  const [questionarioId, setQuestionarioId] = useState<string | null>(null)
  const [secoes, setSecoes] = useState<Secao[]>([])
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const urlPersonalizada = useMemo(
    () => decodeURIComponent(typeof params.urlPersonalizada === 'string' ? params.urlPersonalizada : ''),
    [params.urlPersonalizada],
  )

  const { name: claimName, email: claimEmail } = useMemo(
    () => getUserClaimsFromToken(cookies.token),
    [cookies.token],
  )
  const displayUserName =
    claimName?.trim() || (claimEmail?.includes('@') ? claimEmail.split('@')[0] : claimEmail)?.trim() || 'Usuário'
  const initials = initialsFromName(claimName || displayUserName)

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!urlPersonalizada) {
        setError('URL personalizada inválida.')
        setLoading(false)
        return
      }
      setLoading(true)
      setError(null)
      try {
        const raw = await nextClient<unknown>(`/api/questionario/por-url/${encodeURIComponent(urlPersonalizada)}`)
        if (cancelled) return
        const parsed = normalizePreviewPayload(raw)
        setQuestionarioId(parsed.id)
        setTitulo(parsed.titulo)
        setSecoes(parsed.secoes)
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Não foi possível carregar a prévia.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [urlPersonalizada])

  async function handlePublicar() {
    if (!questionarioId || publishing) return
    setPublishing(true)
    try {
      await nextClient(`/api/questionario/${encodeURIComponent(questionarioId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'publicado' }),
      })
      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY)
      } catch {
        // ignore erro de storage
      }
      toast.success('Questionário publicado com sucesso!')
      router.push('/home')
    } catch (e) {
      toast.danger(e instanceof Error ? e.message : 'Não foi possível publicar o questionário.')
    } finally {
      setPublishing(false)
    }
  }

  if (loading) {
    return <div className="min-h-dvh bg-white" />
  }

  if (error) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-white px-6 text-center" style={{ color: colors.grayText }}>
        {error}
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-white">
      <header
        className="relative flex h-14 items-center justify-center border-b px-6"
        style={{ borderColor: colors.grayLight }}
      >
        <button
          type="button"
          onClick={() => router.back()}
          className="absolute left-6 inline-flex items-center gap-2 rounded-md py-1 pl-1 text-[16px] font-medium cursor-pointer hover:opacity-80"
          style={{ color: colors.black }}
        >
          <ArrowLeft size={18} />
          Voltar
        </button>
        <div className="flex items-center gap-2">
          <Image src="/logoSentiaBlack.png" alt="Sentia" width={90} height={36} className="w-[90px] object-contain" />
          <p className="text-4xl font-semibold leading-none" style={{ color: colors.grayMuted }}>
            Prévia questionário
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1220px] px-6 py-6">
        <div className="mb-5 flex items-start justify-between gap-6">
          <h1 className="text-3xl font-bold" style={{ color: colors.black }}>{titulo}</h1>
          <div className="flex items-center gap-3">
            <Avatar size="sm">
              <Avatar.Fallback>{initials}</Avatar.Fallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold" style={{ color: colors.black }}>{displayUserName}</p>
              {claimEmail ? <p className="text-xs" style={{ color: colors.grayMuted }}>{claimEmail}</p> : null}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {secoes.map((secao, secaoIdx) => {
            const perguntas = sortByOrdem(secao.perguntas ?? [])
            const secaoUmaPergunta = perguntas.length === 1
            const secaoDuasOuTresPerguntas = perguntas.length === 2 || perguntas.length === 3
            const secaoIconeMarkup = secao.icone ? normalizeSvgMarkup(secao.icone) : ''
            const secaoIconeEhSvg = secaoIconeMarkup.toLowerCase().includes('<svg')
            const justifyClass = secaoUmaPergunta
              ? ' justify-content-center'
              : secaoDuasOuTresPerguntas
                ? ' justify-content-between'
                : ''
            return (
              <section key={secao.id || `${secao.nome}-${secaoIdx}`} className="rounded-2xl border p-5" style={{ borderColor: colors.grayLight }}>
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="size-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: colors.pinkLight }}
                    >
                      {secaoIconeEhSvg ? (
                        <div
                          className="size-5 [&>svg]:w-full [&>svg]:h-full"
                          aria-hidden
                          dangerouslySetInnerHTML={{ __html: secaoIconeMarkup }}
                        />
                      ) : (
                        <Clock className="size-5" style={{ color: colors.pink }} aria-hidden />
                      )}
                    </div>
                    <h2 className="truncate text-xl font-semibold" style={{ color: colors.black }}>
                      {secao.nome || `Seção ${secaoIdx + 1}`}
                    </h2>
                  </div>
                  <p className="text-sm" style={{ color: colors.grayMuted }}>Introdução {secaoIdx + 1} de {secoes.length}</p>
                </div>

                <div className={`row gy-5 gx-3 gx-md-4${justifyClass}`}>
                  {perguntas.map((pergunta: Pergunta) => (
                    <div
                      key={pergunta.id}
                      className={
                        secaoUmaPergunta
                          ? 'col-12 col-md-10 col-lg-8'
                          : `col-12 col-md-${pergunta.colWidth ?? 6}`
                      }
                    >
                      {renderPerguntaPreview(pergunta, secaoUmaPergunta)}
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            text={publishing ? 'Publicando...' : 'Publicar'}
            loading={publishing}
            isDisabled={!questionarioId || publishing}
            onPress={handlePublicar}
            className="h-11 min-w-[180px] p-0"
            style={{ backgroundColor: colors.blueButton, color: colors.white }}
          />
        </div>
      </main>
    </div>
  )
}
