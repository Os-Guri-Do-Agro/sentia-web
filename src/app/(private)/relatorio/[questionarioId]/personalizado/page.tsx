'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import AppLoading from '@/app/components/ui/appLoading'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import { baixarElementoComoPdfA4, sanitizarNomeArquivoPdf } from '@/app/service/pdfExport'
import { ESCALA_REACAO_LABELS } from '@/app/components/questionario/tipoPerguntasPersonalizado/escalaReacaoPersonalizado'
import type {
  EstatisticasPersonalizadoData,
  EstatisticasPersonalizadoPergunta,
} from '@/types/api/estatisticas-personalizado'
import { extrairData } from '@/utils/extrairData'
import { toast } from '@heroui/react'

/** Ordem da escala de reação (esquerda → direita). */
const EMOJIS_ESCALA_REACAO = ['😩', '😟', '😐', '🙂', '😄'] as const

function emojiEscalaReacao(descricao: string, ordem: number | null | undefined): string | undefined {
  const byLabel = ESCALA_REACAO_LABELS.findIndex(
    (l) => l.toLowerCase() === descricao.trim().toLowerCase(),
  )
  if (byLabel >= 0) return EMOJIS_ESCALA_REACAO[byLabel]
  if (ordem != null && ordem >= 1 && ordem <= 5) return EMOJIS_ESCALA_REACAO[ordem - 1]
  if (ordem != null && ordem >= 0 && ordem <= 4) return EMOJIS_ESCALA_REACAO[ordem]
  return undefined
}

function labelRespostas(n: number): string {
  return n === 1 ? '1 resposta' : `${n} respostas`
}

function labelRespostasTitulo(n: number): string {
  return n === 1 ? '1 Resposta' : `${n} Respostas`
}

function sortByOrdem<T extends { ordem?: number | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.ordem ?? 1e6) - (b.ordem ?? 1e6))
}

function isTextoLivre(tipo: string | null): boolean {
  return (tipo ?? '').trim().toLowerCase() === 'texto-livre'
}

function isEscalaReacao(tipo: string | null): boolean {
  return (tipo ?? '').trim().toLowerCase() === 'escala-reacao'
}

function renderPergunta(p: EstatisticasPersonalizadoPergunta) {
  if (isTextoLivre(p.tipo) || (p.alternativas?.length ?? 0) === 0) {
    const textos = p.respostasTexto ?? []
    if (textos.length === 0) {
      return (
        <p className="mt-5 text-sm" style={{ color: colors.grayMuted }}>
          Nenhuma resposta em texto.
        </p>
      )
    }
    return (
      <ul className="mt-5 space-y-4">
        {textos.map((texto, i) => (
          <li
            key={`${p.perguntaId}-txt-${i}`}
            className="text-[15px] leading-snug"
            style={{ color: colors.gray }}
          >
            {texto}
          </li>
        ))}
      </ul>
    )
  }

  const alts = sortByOrdem(p.alternativas ?? [])
  const escalaReacao = isEscalaReacao(p.tipo)

  return (
    <ul className="mt-5 space-y-4">
      {alts.map((alt) => {
        const emoji = escalaReacao
          ? emojiEscalaReacao(alt.descricao, alt.ordem)
          : undefined
        return (
          <li key={alt.id}>
            <p
              className="text-[16px] font-bold"
              style={{ color: colors.black }}
            >
              {emoji ? (
                <span className="mr-1.5 font-normal" aria-hidden>
                  {emoji}
                </span>
              ) : null}
              {alt.descricao}
            </p>
            <p className="text-sm" style={{ color: colors.grayMuted }}>
              {labelRespostas(alt.total ?? 0)}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

export default function RelatorioPersonalizadoPage() {
  const params = useParams<{ questionarioId: string }>()
  const questionarioId = params.questionarioId

  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [data, setData] = useState<EstatisticasPersonalizadoData | null>(null)
  const [gerandoPdf, setGerandoPdf] = useState(false)
  const capturaPdfRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!questionarioId) {
      setErro('Questionário inválido.')
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      setErro(null)
      try {
        const raw = await nextClient<
          EstatisticasPersonalizadoData | { data: EstatisticasPersonalizadoData }
        >(
          `/api/questionario/${encodeURIComponent(questionarioId)}/estatisticas-personalizado`,
        )
        if (cancelled) return
        const payload = extrairData(raw)
        if (!payload?.questionarioId) {
          setErro('Não foi possível carregar as estatísticas.')
          setData(null)
          return
        }
        setData(payload)
      } catch (e) {
        if (cancelled) return
        const msg =
          e instanceof NextClientError
            ? e.message
            : e instanceof Error
              ? e.message
              : 'Erro ao carregar estatísticas.'
        setErro(msg)
        setData(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [questionarioId])

  const perguntas = useMemo(
    () => sortByOrdem(data?.perguntas ?? []),
    [data?.perguntas],
  )

  async function baixarPdf() {
    if (!capturaPdfRef.current || gerandoPdf || !data) return
    setGerandoPdf(true)
    try {
      const titulo = data.titulo?.trim() || questionarioId || 'questionario'
      await baixarElementoComoPdfA4(
        capturaPdfRef.current,
        sanitizarNomeArquivoPdf(`Relatório - ${titulo}`),
      )
      toast.success('PDF baixado.')
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao gerar o PDF'))
    } finally {
      setGerandoPdf(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center bg-white">
        <AppLoading text="Carregando relatório..." />
      </div>
    )
  }

  if (erro || !data) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-white px-6">
        <p className="max-w-md text-center text-base" style={{ color: colors.grayText }}>
          {erro ?? 'Relatório indisponível.'}
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-white">
      <div
        ref={capturaPdfRef}
        className="mx-auto w-full max-w-[1300px] px-5 py-8 sm:px-8 md:px-10 md:py-10"
      >
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-medium" style={{ color: colors.black }}>
              Questionário
            </p>
            <h1
              className="mt-1 text-[28px] font-bold leading-tight sm:text-[32px]"
              style={{ color: colors.black }}
            >
              {data.titulo?.trim() || 'Questionário'}
            </h1>
          </div>
          <div data-pdf-exclude className="shrink-0 sm:self-start">
            <Button
              text="Baixar relatório"
              loading={gerandoPdf}
              className="h-9 min-h-9 px-3.5 py-0 text-[13px] font-semibold text-white"
              style={{ backgroundColor: colors.blueButton }}
              onPress={() => {
                void baixarPdf()
              }}
            />
          </div>
        </div>

        <div className="mb-10 flex flex-wrap gap-3 sm:mb-12">
          <div
            className="min-w-[260px] rounded-[10px] border px-4 py-3"
            style={{ borderColor: colors.grayLight }}
          >
            <p className="text-xs" style={{ color: colors.grayMuted }}>
              Aberturas
            </p>
            <p className="mt-0.5 text-[29px] font-bold" style={{ color: colors.black }}>
              {data.numeroAberturas ?? 0}{' '}
              {(data.numeroAberturas ?? 0) === 1 ? 'abertura' : 'aberturas'}
            </p>
          </div>
          <div
            className="min-w-[260px] rounded-[10px] border px-4 py-3"
            style={{ borderColor: colors.grayLight }}
          >
            <p className="text-xs" style={{ color: colors.grayMuted }}>
              Respostas
            </p>
            <p className="mt-0.5 text-[29px] font-bold" style={{ color: colors.black }}>
              {data.totalRespostas} {data.totalRespostas === 1 ? 'resposta' : 'respostas'}
            </p>
          </div>
        </div>

        {perguntas.length === 0 ? (
          <p className="text-base" style={{ color: colors.grayMuted }}>
            Nenhuma pergunta neste questionário.
          </p>
        ) : (
          <div className="divide-y divide-black">
            {perguntas.map((p) => (
              <section key={p.perguntaId} className="py-8 first:pt-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="text-[18px] font-bold" style={{ color: colors.black }}>
                    {p.descricao}
                  </h2>
                  <p className="text-sm" style={{ color: colors.grayMuted }}>
                    {labelRespostasTitulo(p.totalRespostas ?? 0)}
                  </p>
                </div>
                {renderPergunta(p)}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
