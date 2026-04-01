'use client'

import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'
import type { Secao } from '@/types/models/secao'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import { toast } from '@heroui/react'
import { ChevronRight, Clock, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import PerguntaField, { isPerguntaAnswered } from './perguntaField'
import {
  normalizeSecaoDetalhe,
  normalizeSecoesPayload,
  sameSectionOrder,
  sortAlternativas,
  sortByOrdem,
  STORAGE_VERSION,
  storageKeyForUrl,
  type StoredProgress,
} from './questionarioRespostaUtils'

type ResponderQuestionarioFormProps = {
  urlPersonalizada: string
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

export default function ResponderQuestionarioForm({ urlPersonalizada }: ResponderQuestionarioFormProps) {
  const [bootstrapped, setBootstrapped] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [sections, setSections] = useState<Secao[]>([])
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)
  const [sectionDetail, setSectionDetail] = useState<Secao | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [perguntaTipoById, setPerguntaTipoById] = useState<Record<string, string | null>>({})
  const [finalizing, setFinalizing] = useState(false)
  const [questionarioTitulo, setQuestionarioTitulo] = useState('')
  const [completed, setCompleted] = useState(false)
  const [finalizadoSemRespostas, setFinalizadoSemRespostas] = useState(false)

  const totalSections = sections.length
  const sectionIndexDisplay = totalSections ? currentSectionIndex + 1 : 0

  const persist = useCallback(() => {
    if (!urlPersonalizada || !sections.length || completed || finalizadoSemRespostas) return
    const payload: StoredProgress = {
      v: STORAGE_VERSION,
      urlPersonalizada,
      sectionIds: sections.map((s) => s.id),
      currentSectionIndex,
      questionarioTitulo,
      answers,
    }
    try {
      localStorage.setItem(storageKeyForUrl(urlPersonalizada), JSON.stringify(payload))
    } catch {
    }
  }, [
    answers,
    completed,
    currentSectionIndex,
    questionarioTitulo,
    sections,
    urlPersonalizada,
    finalizadoSemRespostas,
  ])

  useEffect(() => {
    if (!bootstrapped || completed || finalizadoSemRespostas) return
    persist()
  }, [bootstrapped, completed, finalizadoSemRespostas, persist])

  useEffect(() => {
    if (!urlPersonalizada) {
      setLoadError('Link inválido.')
      setBootstrapped(true)
      return
    }

    let cancelled = false

    async function bootstrap() {
      setLoadError(null)
      setFinalizadoSemRespostas(false)
      try {
        const raw = await nextClient<unknown>(`/api/secao/por-url-questionario/${urlPersonalizada}`,)
        if (cancelled) return

        const list = sortByOrdem(normalizeSecoesPayload(raw))

        if (!list.length) {
          setSections([])
          setLoadError('Nenhuma pergunta encontrada para este questionário.')
          setBootstrapped(true)
          return
        }

        const ids = list.map((s) => s.id)
        const titulo =
          list[0]?.questionario?.titulo?.trim() || 'Questionário'

        const situacaoRaw = list[0]?.questionario?.status
        if (parseQuestionarioSituacao(situacaoRaw) === QuestionarioSituacao.Finalizado) {
          setQuestionarioTitulo(titulo)
          setSections([])
          setFinalizadoSemRespostas(true)
          setBootstrapped(true)
          return
        }

        let nextAnswers: Record<string, string> = {}
        let nextIndex = 0

        try {
          const storedRaw = localStorage.getItem(storageKeyForUrl(urlPersonalizada))
          if (storedRaw) {
            const parsed = JSON.parse(storedRaw) as Partial<StoredProgress>
            if (
              parsed.v === STORAGE_VERSION &&
              parsed.urlPersonalizada === urlPersonalizada &&
              Array.isArray(parsed.sectionIds) &&
              sameSectionOrder(parsed.sectionIds, ids)
            ) {
              nextAnswers =
                parsed.answers && typeof parsed.answers === 'object' ? { ...parsed.answers } : {}
              const idx = typeof parsed.currentSectionIndex === 'number' ? parsed.currentSectionIndex : 0
              nextIndex = Math.max(0, Math.min(idx, list.length - 1))
            }
          }
        } catch {
          // ignore corrupt storage
        }

        setSections(list)
        setAnswers(nextAnswers)
        setCurrentSectionIndex(nextIndex)
        setQuestionarioTitulo(titulo)
        setBootstrapped(true)
      } catch (e) {
        if (cancelled) return
        setLoadError(e instanceof Error ? e.message : 'Não foi possível carregar o questionário.')
        setBootstrapped(true)
      }
    }

    void bootstrap()
    return () => {
      cancelled = true
    }
  }, [urlPersonalizada])

  useEffect(() => {
    if (!bootstrapped || !sections.length || completed) return
    if (currentSectionIndex < 0 || currentSectionIndex >= sections.length) return

    const id = sections[currentSectionIndex]?.id
    if (!id) return

    let cancelled = false
    setDetailLoading(true)
    setSectionDetail(null)

    void nextClient<unknown>(`/api/secao/${encodeURIComponent(id)}`)
      .then((data) => {
        if (!cancelled) setSectionDetail(normalizeSecaoDetalhe(data))
      })
      .catch((e) => {
        if (!cancelled) {
          toast.danger(e instanceof Error ? e.message : 'Erro ao carregar a seção.')
          setSectionDetail(null)
        }
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [bootstrapped, sections, currentSectionIndex, completed])

  function normalizeTipo(tipo: string | null): string {
    return (tipo ?? '').trim().toLowerCase().replace(/[\s_-]/g, '')
  }

  useEffect(() => {
    const list = sectionDetail?.perguntas
    if (!list || list.length === 0) return

    setPerguntaTipoById((prev) => {
      const next = { ...prev }
      for (const p of list) next[p.id] = p.tipo
      return next
    })
  }, [sectionDetail])

  const perguntasOrdenadas = useMemo(() => {
    const fromDetail = sectionDetail?.perguntas
    const fromList = sections[currentSectionIndex]?.perguntas
    const list = fromDetail && fromDetail.length > 0 ? fromDetail : (fromList ?? [])

    return sortByOrdem(list).map((p) => ({
      ...p,
      alternativas: sortAlternativas(p.alternativas ?? []),
    }))
  }, [sectionDetail, sections, currentSectionIndex])

  const setAnswer = (perguntaId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [perguntaId]: value }))
  }

  const handleNext = () => {
    if (!perguntasOrdenadas.length) {
      toast.warning('Não há perguntas nesta seção.')
      return
    }

    const missing = perguntasOrdenadas.filter(
      (p) => !isPerguntaAnswered(p, p.alternativas ?? [], answers[p.id]),
    )

    if (missing.length) {
      toast.warning('Responda todas as perguntas desta seção antes de continuar.')
      return
    }

    if (currentSectionIndex >= totalSections - 1) {
      void (async () => {
        setFinalizing(true)
        try {
          type FinalizarEnvioDto = {
            respostas: Array<{
              perguntaId: string
              valor?: string
              alternativaId?: string
            }>
          }

          const respostas: FinalizarEnvioDto['respostas'] = Object.entries(answers).map(
            ([perguntaId, rawValue]) => {
              const tipo = perguntaTipoById[perguntaId] ?? null
              const normalized = normalizeTipo(tipo)

              if (normalized === 'textarea' || normalized === 'text') {
                return { perguntaId, valor: rawValue }
              }

              return { perguntaId, alternativaId: rawValue }
            },
          )
          await nextClient(`/api/envio/finalizar/${encodeURIComponent(urlPersonalizada)}`, {
            method: 'POST',
            body: JSON.stringify({ respostas }),
          })

          try {
            localStorage.removeItem(storageKeyForUrl(urlPersonalizada))
          } catch {
            // ignore
          }

          setCompleted(true)
          toast.success('Questionário concluído. Obrigado!')
        } catch (e) {
          toast.danger(e instanceof Error ? e.message : 'Erro ao finalizar envio.')
        } finally {
          setFinalizing(false)
        }
      })()
      return
    }

    setCurrentSectionIndex((i) => i + 1)
  }

  if (!bootstrapped && !loadError) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-3"
        style={{ backgroundColor: colors.white }}
      >
        <Loader2 className="animate-spin size-8" style={{ color: colors.pinkLight }} />
        <p className="text-sm" style={{ color: colors.grayText }}>
          Carregando questionário…
        </p>
      </div>
    )
  }

  if (finalizadoSemRespostas) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 gap-4"
        style={{ backgroundColor: colors.white }}
      >
        <div className="mb-3 flex justify-center">
          <img className="w-[64px] h-[64px]" src="/betaProfile.png" alt="" />
        </div>
        <h1 className="text-center text-xl font-bold max-w-md" style={{ color: colors.black }}>
          {questionarioTitulo}
        </h1>
        <p className="text-center max-w-md text-base leading-relaxed" style={{ color: colors.grayText }}>
          Este questionário foi finalizado e não aceita mais respostas.
        </p>
        <Link href="/home" className="text-sm font-medium underline" style={{ color: colors.blue }}>
          Voltar ao início
        </Link>
      </div>
    )
  }

  if (loadError || !sections.length) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 gap-4"
        style={{ backgroundColor: colors.white }}
      >
        <p className="text-center max-w-md" style={{ color: colors.grayText }}>
          {loadError ?? 'Questionário indisponível.'}
        </p>
        <Link href="/home" className="text-sm font-medium underline" style={{ color: colors.blue }}>
          Voltar ao início
        </Link>
      </div>
    )
  }

  if (completed) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 gap-4"
        style={{ backgroundColor: colors.white }}
      >
        <div className="mb-3 flex justify-center">
          <img className='w-[64px] h-[64px]' src="/betaProfile.png" />
        </div>
        <span className="text-2xl font-bold" style={{ color: colors.black }}>
          Respostas enviadas
        </span>
        <p className="text-center max-w-md text-lg" style={{ color: colors.grayText }}>
          Suas respostas foram enviadas com sucesso.
        </p>
        <Link href="/home">
          <Button text="Ir ao início" style={{ backgroundColor: colors.blue }} />
        </Link>
      </div>
    )
  }

  const secaoAtual = sections[currentSectionIndex]
  const secaoIconeSvg = sectionDetail?.icone ?? secaoAtual?.icone
  const secaoIconeMarkup = secaoIconeSvg ? normalizeSvgMarkup(secaoIconeSvg) : ''
  const secaoIconeEhSvg = secaoIconeMarkup.toLowerCase().includes('<svg')
  const secaoUmaPergunta = perguntasOrdenadas.length === 1
  const secaoDuasOuTresPerguntas =
    perguntasOrdenadas.length === 2 || perguntasOrdenadas.length === 3
  const justifyClass = secaoUmaPergunta
    ? ' justify-content-center'
    : secaoDuasOuTresPerguntas
      ? ' justify-content-between'
      : ''

  const isButtonLoading = detailLoading || finalizing
  const isLastSection = currentSectionIndex >= totalSections - 1
  const buttonText = isLastSection
    ? finalizing
      ? 'Finalizando...'
      : 'Finalizar'
    : detailLoading
      ? 'Carregando...'
      : 'Ir para próximo'

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ backgroundColor: colors.white }}
    >
      <header
        className="h-14 shrink-0 flex items-center justify-center px-4 border-b"
        style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
      >
        <span className="text-xl font-bold tracking-tight" style={{ color: colors.black }}>
          Sentia.
        </span>
      </header>
      <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        <div className="flex flex-1 flex-col justify-center w-full px-3 py-4 md:px-4 md:py-6">
          <div className="max-w-[60vw] mx-auto w-full">
            <h1 className="text-xl md:text-2xl font-bold mb-4" style={{ color: colors.black }}>
              {questionarioTitulo}
            </h1>

            <div
              className="rounded-2xl border p-5 md:p-5 shadow-sm"
              style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="size-10 rounded-xl flex items-center justify-center shrink-0"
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
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold truncate" style={{ color: colors.black }}>
                      {sectionDetail?.nome}
                    </h2>
                  </div>
                </div>
                <p className="text-sm font-medium shrink-0" style={{ color: colors.grayMuted }}>
                  {sectionIndexDisplay} de {totalSections}
                </p>
              </div>

              {detailLoading ? (
                <div className="flex justify-center py-16 gap-2 items-center" style={{ color: colors.grayText }}>
                  <Loader2 className="animate-spin size-5" />
                  Carregando perguntas…
                </div>
              ) : (
                <div
                  className={`row gy-5 gx-3 gx-md-4${justifyClass}`}
                >
                  {perguntasOrdenadas.map((p) => (
                    <div
                      key={p.id}
                      className={
                        secaoUmaPergunta
                          ? 'col-12 col-md-10 col-lg-8'
                          : `col-12 col-md-${p.colWidth ?? 6}`
                      }
                    >
                      <PerguntaField
                        pergunta={p}
                        alternativas={p.alternativas ?? []}
                        value={answers[p.id] ?? ''}
                        onChange={(v) => setAnswer(p.id, v)}
                        singleQuestionInSection={secaoUmaPergunta}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <Button
                text={buttonText}
                icon={isButtonLoading ? Loader2 : ChevronRight}
                iconPosition="right"
                iconSize={18}
                onPress={handleNext}
                isDisabled={isButtonLoading || !perguntasOrdenadas.length}
                style={{ backgroundColor: colors.blue, color: colors.white }}
                className="text-white min-w-[180px]"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
