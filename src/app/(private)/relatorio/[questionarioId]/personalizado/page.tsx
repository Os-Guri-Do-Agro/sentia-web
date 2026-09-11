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
import {
  enpsFaixaFromSecao,
  type EnpsFaixa,
} from '@/app/components/questionario/enpsCondicional'
import type {
  EstatisticasPersonalizadoData,
  EstatisticasPersonalizadoPergunta,
  EstatisticasPersonalizadoSecao,
} from '@/types/api/estatisticas-personalizado'
import { extrairData } from '@/utils/extrairData'
import { toast } from '@heroui/react'

/** Ordem da escala de reação (esquerda → direita). */
const EMOJIS_ESCALA_REACAO = ['😩', '😟', '😐', '🙂', '😄'] as const

const ENPS_TITULO_FAIXA: Record<EnpsFaixa, string> = {
  '0-6': 'Nota 0–6',
  '7-8': 'Nota 7–8',
  '9-10': 'Nota 9–10',
}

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
  const t = (tipo ?? '').trim().toLowerCase().replace(/_/g, '-')
  return t === 'texto-livre' || t === 'textarea' || t === 'text' || t === 'texto' || t === 'sugestao'
}

function isEscalaReacao(tipo: string | null): boolean {
  const t = (tipo ?? '').trim().toLowerCase().replace(/_/g, '-')
  return t === 'escala-reacao' || t === 'sentimentohoje' || t === 'sentimento'
}

function isEscalaNumerica(tipo: string | null): boolean {
  const t = (tipo ?? '').trim().toLowerCase().replace(/_/g, '-')
  return t === 'escala-numerica' || t === 'enps'
}

function normalizeTipo(tipo: string | null | undefined): string {
  const raw = String(tipo ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_')
  if (raw === 'CLIMA' || raw === 'PESQUISA_DE_CLIMA') return 'PESQUISA_CLIMA'
  if (raw === 'PULSO' || raw === 'PESQUISA_DE_PULSO') return 'PESQUISA_PULSO'
  return raw
}

type SecaoRelatorio = {
  id: string
  titulo: string
  totalRespostas: number
  perguntas: EstatisticasPersonalizadoPergunta[]
}

function tituloSecaoFromMeta(nome?: string | null, descricao?: string | null): string {
  return nome?.trim() || descricao?.trim() || ''
}

function totalRespostasSecao(perguntas: EstatisticasPersonalizadoPergunta[]): number {
  if (perguntas.length === 0) return 0
  return Math.max(...perguntas.map((p) => p.totalRespostas ?? 0))
}

function metaSecaoPergunta(p: EstatisticasPersonalizadoPergunta): {
  secaoId?: string | null
  secaoNome?: string | null
  secaoDescricao?: string | null
  secaoOrdem?: number | null
} {
  return {
    secaoId: p.secaoId ?? p.secao?.id,
    secaoNome: p.secaoNome ?? p.secao?.nome,
    secaoDescricao: p.secaoDescricao ?? p.secao?.descricao,
    secaoOrdem: p.secaoOrdem ?? p.secao?.ordem,
  }
}

function secaosFromData(data: EstatisticasPersonalizadoData): EstatisticasPersonalizadoSecao[] {
  if (Array.isArray(data.secaos) && data.secaos.length > 0) return data.secaos
  if (Array.isArray(data.secoes) && data.secoes.length > 0) return data.secoes
  return []
}

/** Monta seções a partir de `secaos`/`secoes` ou agrupando `perguntas` por seção. */
function buildSecoesRelatorio(data: EstatisticasPersonalizadoData): SecaoRelatorio[] {
  const secaosApi = secaosFromData(data)
  if (secaosApi.length > 0) {
    return sortByOrdem(secaosApi).map((s: EstatisticasPersonalizadoSecao) => {
      const perguntas = sortByOrdem(s.perguntas ?? [])
      return {
        id: s.id,
        titulo: tituloSecaoFromMeta(s.nome, s.descricao) || 'Seção',
        totalRespostas:
          s.totalRespostas != null ? s.totalRespostas : totalRespostasSecao(perguntas),
        perguntas,
      }
    })
  }

  const perguntas = sortByOrdem(data.perguntas ?? [])
  const hasSecaoMeta = perguntas.some((p) => {
    const m = metaSecaoPergunta(p)
    return Boolean(m.secaoId || m.secaoNome || m.secaoDescricao)
  })
  if (!hasSecaoMeta) {
    return perguntas.map((p) => ({
      id: p.perguntaId,
      titulo: p.descricao,
      totalRespostas: p.totalRespostas ?? 0,
      perguntas: [p],
    }))
  }

  const map = new Map<string, SecaoRelatorio & { ordem: number }>()
  for (const p of perguntas) {
    const m = metaSecaoPergunta(p)
    const key = m.secaoId?.trim() || `nome:${m.secaoNome ?? m.secaoDescricao ?? p.perguntaId}`
    const existing = map.get(key)
    if (existing) {
      existing.perguntas.push(p)
      existing.totalRespostas = Math.max(existing.totalRespostas, p.totalRespostas ?? 0)
      continue
    }
    map.set(key, {
      id: key,
      titulo: tituloSecaoFromMeta(m.secaoNome, m.secaoDescricao) || p.descricao,
      totalRespostas: p.totalRespostas ?? 0,
      perguntas: [p],
      ordem: m.secaoOrdem ?? p.ordem ?? 1e6,
    })
  }
  return [...map.values()]
    .sort((a, b) => a.ordem - b.ordem)
    .map(({ ordem: _o, ...rest }) => rest)
}

function tituloSecaoEnps(secao: SecaoRelatorio): string {
  const faixa = enpsFaixaFromSecao({ nome: secao.titulo, descricao: secao.titulo })
  if (faixa) return ENPS_TITULO_FAIXA[faixa]
  const temEscala = secao.perguntas.some((p) => isEscalaNumerica(p.tipo))
  if (temEscala) return 'NPS interno'
  return secao.titulo || 'Seção'
}

function formatLabelEscalaEnps(descricao: string): string {
  const n = Number(descricao.trim())
  if (!Number.isFinite(n)) return descricao
  if (n >= 0 && n <= 9) return String(n).padStart(2, '0')
  return String(n)
}

function renderAlternativas(
  p: EstatisticasPersonalizadoPergunta,
  opts?: { enpsEscala?: boolean; clima?: boolean },
) {
  if (isTextoLivre(p.tipo) || (p.alternativas?.length ?? 0) === 0) {
    const textos = p.respostasTexto ?? []
    if (textos.length === 0) {
      return (
        <p className="mt-3 text-sm" style={{ color: colors.grayMuted }}>
          Nenhuma resposta em texto.
        </p>
      )
    }
    return (
      <ul className="mt-3 space-y-4">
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
  const enpsEscala = Boolean(opts?.enpsEscala)
  const clima = Boolean(opts?.clima)

  return (
    <ul className={clima ? 'mt-2 space-y-3' : 'mt-3 space-y-4'}>
      {alts.map((alt) => {
        const emoji = escalaReacao
          ? emojiEscalaReacao(alt.descricao, alt.ordem)
          : undefined
        const label = enpsEscala ? formatLabelEscalaEnps(alt.descricao) : alt.descricao
        return (
          <li key={alt.id}>
            <p
              className={clima ? 'text-[15px] font-bold leading-snug' : 'text-[16px] font-bold'}
              style={{ color: colors.black }}
            >
              {emoji ? (
                <span className="mr-1.5 font-normal" aria-hidden>
                  {emoji}
                </span>
              ) : null}
              {label}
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

function SecaoCabecalho({
  titulo,
  total,
  contadorMuted = false,
}: {
  titulo: string
  total: number
  contadorMuted?: boolean
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2
        className={contadorMuted ? 'text-[22px] font-bold' : 'text-[25px] font-bold'}
        style={{ color: colors.black }}
      >
        {titulo}
      </h2>
      <p
        className="text-sm"
        style={{ color: contadorMuted ? colors.grayMuted : colors.black }}
      >
        {labelRespostasTitulo(total)}
      </p>
    </div>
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

  const tipo = normalizeTipo(data?.tipo)
  const isEnps = tipo === 'ENPS'
  const secoes = useMemo(() => (data ? buildSecoesRelatorio(data) : []), [data])
  const isClima =
    tipo === 'PESQUISA_CLIMA' ||
    (!isEnps &&
      secoes.length > 0 &&
      secoes.every((s) => s.perguntas.length >= 2) &&
      secoes.some((s) => s.perguntas.length >= 3))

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
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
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

        <div className="mb-8 flex flex-wrap gap-3 sm:mb-8">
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

        {secoes.length === 0 ? (
          <p className="text-base" style={{ color: colors.grayMuted }}>
            Nenhuma pergunta neste questionário.
          </p>
        ) : isEnps ? (
          <div className="divide-y divide-black">
            {secoes.map((secao) => {
              const titulo = tituloSecaoEnps(secao)
              const soEscala =
                secao.perguntas.length === 1 && isEscalaNumerica(secao.perguntas[0]?.tipo)
              return (
                <section key={secao.id} className="py-8 first:pt-0">
                  <SecaoCabecalho titulo={titulo} total={secao.totalRespostas} />
                  {soEscala
                    ? renderAlternativas(secao.perguntas[0], { enpsEscala: true })
                    : secao.perguntas.map((p) => (
                      <div key={p.perguntaId} className="mt-2">
                        {renderAlternativas(p)}
                      </div>
                    ))}
                </section>
              )
            })}
          </div>
        ) : isClima ? (
          <div className="divide-y divide-black">
            {secoes.map((secao) => (
              <section key={secao.id} className="py-8 first:pt-0">
                <SecaoCabecalho
                  titulo={secao.titulo}
                  total={secao.totalRespostas}
                  contadorMuted
                />
                <div className="mt-3 grid grid-cols-1 items-start gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                  {secao.perguntas.map((p) => (
                    <div key={p.perguntaId} className="min-w-0">
                      <h3
                        className="text-[16px] font-bold leading-snug"
                        style={{ color: colors.black }}
                      >
                        {p.descricao}
                      </h3>
                      {renderAlternativas(p, { clima: true })}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-black">
            {secoes.map((secao) => {
              const umaPergunta = secao.perguntas.length === 1
              const titulo =
                umaPergunta && secao.titulo === secao.perguntas[0]?.descricao
                  ? secao.perguntas[0].descricao
                  : secao.titulo || secao.perguntas[0]?.descricao || 'Seção'
              return (
                <section key={secao.id} className="py-8 first:pt-0">
                  <SecaoCabecalho titulo={titulo} total={secao.totalRespostas} />
                  {umaPergunta
                    ? renderAlternativas(secao.perguntas[0])
                    : secao.perguntas.map((p) => (
                      <div key={p.perguntaId} className="mt-6">
                        {p.descricao !== titulo ? (
                          <h3
                            className="text-[16px] font-bold leading-snug"
                            style={{ color: colors.black }}
                          >
                            {p.descricao}
                          </h3>
                        ) : null}
                        {renderAlternativas(p)}
                      </div>
                    ))}
                </section>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
