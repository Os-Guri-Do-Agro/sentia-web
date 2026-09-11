'use client'

import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import AppLoading from '@/app/components/ui/appLoading'
import { nextClient } from '@/app/service/nextClient'
import type { Secao } from '@/types/models/secao'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import { Avatar, toast } from '@heroui/react'
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useCookies } from 'react-cookie'
import {
  getUserClaimsFromToken,
  initialsFromName,
} from '@/app/service/decodeJwtPayload'
import { privateHomePathForToken } from '@/app/service/auth'
import PerguntaField, { isPerguntaAnswered } from './perguntaField'
import PerguntaFieldPersonalizado from './perguntaFieldPersonalizado'
import PerguntaObrigatoriaSuffix from './perguntaObrigatoriaSuffix'
import {
  isRespostaTextoLivreTipo,
  mapTipoParaPersonalizado,
} from './mapTipoPerguntaPersonalizado'
import {
  materialIconClassName,
  parseReferenciaIconeMaterial,
} from '@/app/components/questionario/secaoIconeMaterial'
import {
  enpsConditionalSectionIndex,
  enpsFaixaFromScore,
  enpsMainSectionIndex,
  enpsPerguntaIdsForaDaFaixa,
  enpsScoreFromPerguntas,
  isEnpsSecaoCondicional,
} from './enpsCondicional'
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
import { IconInstagram, IconLinkedIn } from '@/icons/icons'
import Image from 'next/image'

type ResponderQuestionarioFormProps = {
  urlPersonalizada: string
  userScope?: string | null
  /**
   * `template` = Clima / Pulso / eNPS: estilos do preview (componentes personalizados).
   * Mantém 1 seção por vez + validação obrigatória.
   */
  variant?: 'nr1' | 'template'
  tipoQuestionario?: string | null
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

export default function ResponderQuestionarioForm({
  urlPersonalizada,
  userScope = null,
  variant = 'nr1',
  tipoQuestionario = null,
}: ResponderQuestionarioFormProps) {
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

  const [bootstrapped, setBootstrapped] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [sections, setSections] = useState<Secao[]>([])
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)
  const [sectionDetail, setSectionDetail] = useState<Secao | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [perguntaTipoById, setPerguntaTipoById] = useState<Record<string, string | null>>({})
  /** Ids de perguntas por seção (preenchido ao carregar o detalhe) — usado no eNPS. */
  const [perguntaIdsBySecaoId, setPerguntaIdsBySecaoId] = useState<Record<string, string[]>>({})
  /** Nota da escala eNPS escolhida na seção principal (para filtrar condicional no finalize). */
  const [enpsScoreSalvo, setEnpsScoreSalvo] = useState<number | null>(null)
  const [finalizing, setFinalizing] = useState(false)
  const [questionarioTitulo, setQuestionarioTitulo] = useState('')
  const [completed, setCompleted] = useState(false)
  const [semRespostasMessage, setSemRespostasMessage] = useState<string | null>(null)
  const semRespostasBloqueado = semRespostasMessage !== null

  const totalSections = sections.length
  const sectionIndexDisplay = totalSections ? currentSectionIndex + 1 : 0
  const isTemplateEarly = variant === 'template'
  const isEnps = (tipoQuestionario ?? '').toUpperCase() === 'ENPS'

  const persist = useCallback(() => {
    if (!urlPersonalizada || !sections.length || completed || semRespostasBloqueado) return
    const payload: StoredProgress = {
      v: STORAGE_VERSION,
      urlPersonalizada,
      sectionIds: sections.map((s) => s.id),
      currentSectionIndex,
      questionarioTitulo,
      answers,
    }
    try {
      localStorage.setItem(storageKeyForUrl(urlPersonalizada, userScope), JSON.stringify(payload))
    } catch {
    }
  }, [
    answers,
    completed,
    currentSectionIndex,
    questionarioTitulo,
    sections,
    urlPersonalizada,
    userScope,
    semRespostasBloqueado,
  ])

  useEffect(() => {
    if (!bootstrapped || completed || semRespostasBloqueado) return
    persist()
  }, [bootstrapped, completed, semRespostasBloqueado, persist])

  useEffect(() => {
    if (!urlPersonalizada) {
      setLoadError('Link inválido.')
      setBootstrapped(true)
      return
    }

    let cancelled = false

    async function bootstrap() {
      setLoadError(null)
      setSemRespostasMessage(null)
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
        const situacao = parseQuestionarioSituacao(situacaoRaw)
        if (situacao === QuestionarioSituacao.Finalizado || situacao === QuestionarioSituacao.Rascunho) {
          const message =
            situacao === QuestionarioSituacao.Rascunho
              ? 'Questionário não disponível para respostas.'
              : 'Este questionário foi finalizado e não aceita mais respostas.'
          setQuestionarioTitulo(titulo)
          setSections([])
          setSemRespostasMessage(message)
          setBootstrapped(true)
          return
        }

        let nextAnswers: Record<string, string> = {}
        let nextIndex = 0

        try {
          const storedRaw = localStorage.getItem(storageKeyForUrl(urlPersonalizada, userScope))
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
        setEnpsScoreSalvo(null)
        setPerguntaIdsBySecaoId({})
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

  useEffect(() => {
    const list = sectionDetail?.perguntas
    if (!list || list.length === 0 || !sectionDetail?.id) return

    setPerguntaTipoById((prev) => {
      const next = { ...prev }
      for (const p of list) next[p.id] = p.tipo
      return next
    })
    setPerguntaIdsBySecaoId((prev) => ({
      ...prev,
      [sectionDetail.id]: list.map((p) => p.id),
    }))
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
    // eNPS: ao mudar a nota na seção principal, remove respostas das outras faixas
    // (estado + localStorage via persist) para não enviar 2 opcionais.
    if (isEnps && !isEnpsSecaoCondicional(sections[currentSectionIndex])) {
      const nextAnswers = { ...answers, [perguntaId]: value }
      const score = enpsScoreFromPerguntas(perguntasOrdenadas, nextAnswers)
      const faixa = score != null ? enpsFaixaFromScore(score) : null
      const idsFora = enpsPerguntaIdsForaDaFaixa(
        sections,
        faixa,
        perguntaIdsBySecaoId,
      )
      for (const id of idsFora) delete nextAnswers[id]
      setAnswers(nextAnswers)
      setEnpsScoreSalvo(score)
      return
    }
    setAnswers((prev) => ({ ...prev, [perguntaId]: value }))
  }

  const finalizarEnvio = useCallback(async (scoreOverride?: number | null) => {
    setFinalizing(true)
    try {
      type FinalizarEnvioDto = {
        respostas: Array<{
          perguntaId: string
          valor?: string
          alternativaId?: string
        }>
      }

      const idsIgnorar = new Set<string>()
      if (isEnps) {
        const score =
          scoreOverride ??
          enpsScoreSalvo ??
          enpsScoreFromPerguntas(perguntasOrdenadas, answers)
        const faixa = score != null ? enpsFaixaFromScore(score) : null
        for (const id of enpsPerguntaIdsForaDaFaixa(sections, faixa, perguntaIdsBySecaoId)) {
          idsIgnorar.add(id)
        }
      }

      const respostas: FinalizarEnvioDto['respostas'] = []
      for (const [perguntaId, rawValue] of Object.entries(answers)) {
        if (idsIgnorar.has(perguntaId)) continue
        const tipo = perguntaTipoById[perguntaId] ?? null
        if (isRespostaTextoLivreTipo(tipo)) {
          const texto = rawValue.trim()
          if (!texto) continue
          respostas.push({ perguntaId, valor: texto })
          continue
        }
        if (!rawValue.trim()) continue
        respostas.push({ perguntaId, alternativaId: rawValue })
      }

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
  }, [
    answers,
    enpsScoreSalvo,
    isEnps,
    perguntaIdsBySecaoId,
    perguntaTipoById,
    perguntasOrdenadas,
    sections,
    urlPersonalizada,
    userScope,
  ])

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

    const secaoAgora = sections[currentSectionIndex]
    const ehCondicionalEnps = isEnps && isEnpsSecaoCondicional(secaoAgora)

    // eNPS: após a escala, só a seção da faixa da nota
    if (isEnps && !ehCondicionalEnps) {
      const score = enpsScoreFromPerguntas(perguntasOrdenadas, answers)
      const faixa = score != null ? enpsFaixaFromScore(score) : null
      if (faixa == null) {
        toast.warning('Selecione uma nota de 0 a 10 para continuar.')
        return
      }

      const nextIdx = enpsConditionalSectionIndex(sections, faixa)
      const idsFora = enpsPerguntaIdsForaDaFaixa(sections, faixa, perguntaIdsBySecaoId)
      if (idsFora.length) {
        setAnswers((prev) => {
          const next = { ...prev }
          for (const id of idsFora) delete next[id]
          return next
        })
      }

      setEnpsScoreSalvo(score)

      if (nextIdx < 0) {
        void finalizarEnvio(score)
        return
      }

      setCurrentSectionIndex(nextIdx)
      return
    }

    if (ehCondicionalEnps || currentSectionIndex >= totalSections - 1) {
      void finalizarEnvio()
      return
    }

    setCurrentSectionIndex((i) => i + 1)
  }

  const canGoBackSection = currentSectionIndex > 0

  const handlePreviousSection = () => {
    if (!canGoBackSection) return
    if (isEnps && isEnpsSecaoCondicional(sections[currentSectionIndex])) {
      setCurrentSectionIndex(enpsMainSectionIndex(sections))
      return
    }
    setCurrentSectionIndex((i) => Math.max(0, i - 1))
  }

  if (!bootstrapped && !loadError) {
    return (
      <div style={{ backgroundColor: colors.white }}>
        <AppLoading
          text="Carregando questionário..."
          className="min-h-screen flex flex-col items-center justify-center gap-3"
          iconClassName="size-8 animate-[spin_1.6s_linear_infinite]"
        />
      </div>
    )
  }

  if (semRespostasBloqueado) {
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
          <div className="mb-3 flex justify-center">
            <img className="h-16 w-16" src="/betaProfileManSad.png" alt="" />
          </div>
          <h1 className="max-w-md text-center text-xl font-bold" style={{ color: colors.black }}>
            {questionarioTitulo}
          </h1>
          <p className="max-w-md text-center text-base leading-relaxed" style={{ color: colors.grayText }}>
            {semRespostasMessage}
          </p>
          <Link href={homePath} className="text-sm font-medium underline" style={{ color: colors.blue }}>
            Voltar ao início
          </Link>
        </main>

        <footer className="shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          <div className="relative mx-auto flex w-full max-w-screen-2xl flex-col items-center">
            <div className="flex items-center gap-6 text-black">
              <a
                href="https://www.instagram.com/sentia.health/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black transition-opacity hover:opacity-80"
                aria-label="Instagram"
              >
                <IconInstagram className="h-7 w-7" />
              </a>
              <a
                href="https://www.linkedin.com/company/wearesentia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black transition-opacity hover:opacity-80"
                aria-label="LinkedIn"
              >
                <IconLinkedIn className="h-7 w-7" />
              </a>
            </div>
            <p className="mt-2 max-w-3xl text-center text-sm font-bold leading-relaxed text-black">
              Copyright ©{new Date().getFullYear()} Sentia
            </p>
          </div>
        </footer>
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
          <div className="flex justify-center">
            <img className="h-16 w-16" src="/betaProfileMan2.png" alt="" />
          </div>
          <span className="text-2xl font-bold" style={{ color: colors.black }}>
            Respostas enviadas
          </span>
          <p className="m-0 max-w-md text-center text-lg leading-[1.1]" style={{ color: colors.grayText }}>
            Parabéns, questionário concluído
            e respostas enviadas com sucesso!
          </p>
          <Button
            text="Voltar ao início"
            onPress={() => router.push(homePath)}
            style={{ backgroundColor: colors.black, color: colors.white }}
            className="mt-2 min-w-[200px] text-white p-3"
          />
        </main>

        <footer className="shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          <div className="relative mx-auto flex w-full max-w-screen-2xl flex-col items-center">
            <div className="flex items-center gap-6 text-black">
              <a
                href="https://www.instagram.com/sentia.health/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black transition-opacity hover:opacity-80"
                aria-label="Instagram"
              >
                <IconInstagram className="h-7 w-7" />
              </a>
              <a
                href="https://www.linkedin.com/company/wearesentia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black transition-opacity hover:opacity-80"
                aria-label="LinkedIn"
              >
                <IconLinkedIn className="h-7 w-7" />
              </a>
            </div>
            <p className="mt-2 max-w-3xl text-center text-sm font-bold leading-relaxed text-black">
              Copyright ©{new Date().getFullYear()} Sentia
            </p>
          </div>
        </footer>
      </div>
    )
  }

  const secaoAtual = sections[currentSectionIndex]
  const secaoIconeRaw = sectionDetail?.icone ?? secaoAtual?.icone
  const secaoMaterialIcon = parseReferenciaIconeMaterial(secaoIconeRaw)
  const secaoIconeMarkup =
    secaoIconeRaw && !secaoMaterialIcon ? normalizeSvgMarkup(secaoIconeRaw) : ''
  const secaoIconeEhSvg = secaoIconeMarkup.toLowerCase().includes('<svg')
  const temIconeSecao = Boolean(secaoMaterialIcon || secaoIconeEhSvg)
  const tituloSecaoRaw =
    (sectionDetail?.nome ?? secaoAtual?.nome)?.trim() ||
    (sectionDetail?.descricao ?? secaoAtual?.descricao)?.trim() ||
    ''
  /** eNPS condicional: descrição técnica ("Condicional à resposta…") não aparece na resposta. */
  const tituloSecao =
    isEnps && isEnpsSecaoCondicional(sectionDetail ?? secaoAtual) ? '' : tituloSecaoRaw
  const secaoUmaPergunta = perguntasOrdenadas.length === 1
  const variasPerguntas = perguntasOrdenadas.length >= 2
  const isTemplate = isTemplateEarly
  const isClima = (tipoQuestionario ?? '').toUpperCase() === 'PESQUISA_CLIMA'
  const gridClima = isTemplate && (isClima || perguntasOrdenadas.length >= 3)
  const secaoDuasOuTresPerguntas =
    perguntasOrdenadas.length === 2 || perguntasOrdenadas.length === 3
  const justifyClass = secaoUmaPergunta
    ? ' justify-content-center'
    : secaoDuasOuTresPerguntas
      ? ' justify-content-between'
      : ''

  const ehCondicionalEnpsAtual =
    isEnps && isEnpsSecaoCondicional(sectionDetail ?? secaoAtual)
  const progressTotal = isEnps ? 2 : totalSections
  const progressCurrent = isEnps
    ? ehCondicionalEnpsAtual
      ? 2
      : 1
    : sectionIndexDisplay

  const isButtonLoading = detailLoading || finalizing
  const isLastSection = isEnps
    ? ehCondicionalEnpsAtual
    : currentSectionIndex >= totalSections - 1
  const buttonText = isLastSection
    ? finalizing
      ? 'Finalizando...'
      : 'Finalizar'
    : detailLoading
      ? 'Carregando...'
      : 'Ir para próximo'

  const maxWUmaPergunta = isEnps ? 'max-w-[600px]' : 'max-w-[450px]'

  function renderPerguntaTemplate(p: (typeof perguntasOrdenadas)[number]) {
    const alternativas = p.alternativas ?? []
    const tipoPers = mapTipoParaPersonalizado(p, alternativas, isEnps && secaoUmaPergunta)
    const opcoes = alternativas.map((a) => ({ id: a.id, descricao: a.descricao }))

    /**
     * Sentimento e demais (1 pergunta): coluna centralizada + texto à esquerda.
     * Só os smiles do sentimento ficam `justify-center` na coluna.
     */
    const isSentimento = tipoPers === 'escala-reacao'
    const usarColunaCentral =
      isSentimento || (secaoUmaPergunta && !gridClima)

    const wrapClass = usarColunaCentral
      ? `mx-auto flex w-full flex-col items-stretch text-left ${maxWUmaPergunta}`
      : 'flex min-w-0 w-full flex-col text-left'

    const tituloClass = [
      'w-full text-left',
      gridClima && variasPerguntas
        ? 'text-[15px] font-bold leading-snug'
        : 'text-[16px] font-bold leading-snug',
    ].join(' ')

    const fieldClassName = isSentimento
      ? 'mt-4 flex w-full flex-wrap items-center justify-center gap-4'
      : undefined

    return (
      <div key={p.id} className={wrapClass}>
        <p className={tituloClass} style={{ color: colors.black }}>
          {p.descricao}
          <PerguntaObrigatoriaSuffix
            obrigatorio={p.obrigatorio}
            exibirAsterisco={!isTemplate}
          />
        </p>
        {p.subTitulo?.trim() ? (
          <p className="mt-1 w-full text-left text-[14px] leading-snug" style={{ color: '#444444' }}>
            {p.subTitulo.trim()}
          </p>
        ) : null}
        <div className="w-full">
          <PerguntaFieldPersonalizado
            tipo={tipoPers}
            opcoes={opcoes}
            perguntaId={p.id}
            value={answers[p.id] ?? ''}
            onChange={(v) => setAnswer(p.id, v)}
            readOnly={false}
            className={fieldClassName}
            placeholder={
              tipoPers === 'texto-livre' && p.obrigatorio === false
                ? 'Insira sugestão (opcional)'
                : undefined
            }
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ backgroundColor: colors.white }}
    >
      <header
        className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b px-3 sm:gap-3 sm:pl-8 sm:pr-6"
        style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
      >
        <button
          type="button"
          onClick={() => router.push(homePath)}
          className="justify-self-start inline-flex cursor-pointer items-center gap-1.5 rounded-md py-1 pl-0.5 text-base font-medium hover:opacity-80 sm:gap-2 sm:pl-1 sm:text-[18px]"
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
        <div className="flex w-full flex-1 flex-col justify-start px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-center sm:px-6 sm:py-4 md:py-6">
          <div className="mx-auto w-full max-w-3xl lg:max-w-[min(60vw,56rem)]">
            <div className="mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <h1
                className="min-w-0 text-lg font-bold leading-snug sm:text-xl md:text-2xl"
                style={{ color: colors.black }}
              >
                {questionarioTitulo}
              </h1>
              {showLoggedUser ? (
                <div
                  className="flex w-full shrink-0 items-center gap-2.5 sm:w-auto sm:max-w-[min(100%,280px)] sm:gap-3"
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
                      <p
                        className="truncate text-xs font-normal"
                        style={{ color: colors.grayMuted }}
                        title={claimEmail.trim()}
                      >
                        {claimEmail.trim()}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <div
              className="rounded-xl border p-4 shadow-sm sm:rounded-2xl sm:p-5"
              style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
            >
              <div className="mb-4 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 md:mb-8">
                <div className="flex min-w-0 items-center gap-3">
                  {temIconeSecao ? (
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-full sm:size-10"
                      style={{
                        backgroundColor: isTemplate ? '#F5F5F5' : colors.pinkLight,
                      }}
                    >
                      {secaoMaterialIcon ? (
                        <i
                          className={`${materialIconClassName(secaoMaterialIcon.style)} text-[20px] leading-none`}
                          style={{ color: isTemplate ? colors.gray : colors.pink }}
                          aria-hidden
                        >
                          {secaoMaterialIcon.glyphName}
                        </i>
                      ) : (
                        <div
                          className="size-5 [&>svg]:h-full [&>svg]:w-full"
                          aria-hidden
                          dangerouslySetInnerHTML={{ __html: secaoIconeMarkup }}
                        />
                      )}
                    </div>
                  ) : !isTemplate ? (
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-full sm:size-10"
                      style={{ backgroundColor: colors.pinkLight }}
                    >
                      <Clock className="size-5" style={{ color: colors.pink }} aria-hidden />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {tituloSecao ? (
                      <h2
                        className="text-base font-semibold leading-snug wrap-break-word sm:text-lg"
                        style={{ color: colors.black }}
                      >
                        {tituloSecao}
                      </h2>
                    ) : null}
                    <p
                      className={`mt-0.5 text-sm font-medium sm:hidden ${tituloSecao ? '' : 'mt-0'}`}
                      style={{ color: colors.grayMuted }}
                    >
                      {progressCurrent} de {progressTotal}
                    </p>
                  </div>
                </div>
                <p
                  className="hidden shrink-0 text-sm font-medium sm:block"
                  style={{ color: colors.grayMuted }}
                >
                  {progressCurrent} de {progressTotal}
                </p>
              </div>

              {detailLoading ? (
                <AppLoading
                  text="Carregando perguntas..."
                  className="flex justify-center py-16 gap-2 items-center"
                  iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
                />
              ) : isTemplate ? (
                gridClima && variasPerguntas ? (
                  <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                    {perguntasOrdenadas.map((p) => renderPerguntaTemplate(p))}
                  </div>
                ) : (
                  <div className={secaoUmaPergunta ? 'w-full' : 'space-y-8'}>
                    {perguntasOrdenadas.map((p) => renderPerguntaTemplate(p))}
                  </div>
                )
              ) : (
                <div
                  className={`row gy-3 gx-2 gx-md-4 sm:gy-5 sm:gx-3${justifyClass}`}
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

            <div
              className={`mt-4 flex flex-col-reverse gap-3 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center ${canGoBackSection ? 'sm:justify-between' : 'sm:justify-end'}`}
            >
              {canGoBackSection ? (
                <Button
                  text="Voltar"
                  icon={ChevronLeft}
                  iconPosition="left"
                  iconSize={18}
                  onPress={handlePreviousSection}
                  isDisabled={isButtonLoading}
                  style={{
                    backgroundColor: colors.white,
                    color: colors.black,
                    border: `1px solid ${colors.grayLight}`,
                  }}
                  className="w-full min-w-0 text-black sm:w-auto sm:min-w-[160px]"
                />
              ) : null}
              <Button
                text={buttonText}
                icon={isButtonLoading ? Loader2 : ChevronRight}
                iconPosition="right"
                iconSize={18}
                onPress={handleNext}
                loading={isButtonLoading}
                isDisabled={isButtonLoading || !perguntasOrdenadas.length}
                style={{ backgroundColor: colors.blueButton, color: colors.white }}
                className="w-full min-w-0 text-white sm:w-auto sm:min-w-[180px]"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
