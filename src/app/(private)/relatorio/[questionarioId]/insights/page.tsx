'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { RefreshCw } from 'lucide-react'
import {
  compararSentimentoHojeMelhorPrimeiro,
  indiceSentimentoHoje,
  SENTIMENTO_HOJE_CORES,
  SENTIMENTO_HOJE_ICONES,
} from '@/app/components/questionario/tipoPerguntas/sentimentoHoje'
import { Modal, toast } from '@heroui/react'
import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import { useRelatorioQuestionarioStore } from '@/stores/relatorioQuestionarioStore'
import { nextClient } from '@/app/service/nextClient'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import { nomeArquivoPdfRelatorio } from '@/app/(private)/relatorio/relatorioPaths'
import { extrairMensagemErro } from '@/app/service/error'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import type { InsightsRelatorioData, OutroInsight } from '@/types/api/insights-relatorio'
import { IconeAutuacao, IconeExposicaoAoRisco } from '@/icons/icons'
import { ArrowRight } from 'lucide-react'
import RelatorioInsightsCabecalho from './relatorioInsightsCabecalho'
import {
  extrairData,
  previewSugestao,
  textoDaSugestao,
} from '@/app/(private)/relatorio/[questionarioId]/insights/insightsRelatorioShared'

function valorPercentual(valor: unknown): string {
  if (typeof valor === 'number') return `${Math.round(valor)}%`
  if (typeof valor === 'string') return valor
  return '—'
}

function percentualNumero(valor: unknown): number {
  if (typeof valor === 'number') return Math.max(0, Math.min(100, valor))
  if (typeof valor === 'string') {
    const parsed = Number(valor.replace('%', '').replace(',', '.').trim())
    if (!Number.isNaN(parsed)) return Math.max(0, Math.min(100, parsed))
  }
  return 0
}

function formatarReais(valor?: number): string {
  if (typeof valor !== 'number' || Number.isNaN(valor)) return '—'
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}

function BlocoDistribuicaoInsight({
  insight,
  indice,
}: {
  insight: OutroInsight
  indice: number
}) {
  return (
    <div className="min-w-0">
      <p
        className="truncate border-b border-slate-200 pb-2 text-base font-semibold text-slate-900"
        title={insight.descricao}
      >
        {insight.descricao}
      </p>
      <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
        {(insight.opcoes ?? []).map((opcao, opcaoIdx) => (
          <li
            key={`${insight.perguntaId ?? indice}-${opcao.descricao ?? opcaoIdx}`}
            className="min-w-0"
          >
            <div className="relative flex h-6 w-full min-w-0 items-center overflow-hidden rounded-[2px]">
              <div
                className="pointer-events-none absolute inset-y-0 left-0 rounded-[2px] bg-[#EDF3FD]"
                style={{ width: `${percentualNumero(opcao.percentual)}%` }}
              />
              <span
                className="relative z-10 min-w-0 flex-1 truncate px-1.5 py-[2px] text-left text-xs font-medium text-slate-800"
                title={opcao.descricao?.trim() ? opcao.descricao : undefined}
              >
                {opcao.descricao}
              </span>
              <strong className="relative z-10 shrink-0 px-1.5 py-[2px] text-right text-xs font-semibold tabular-nums text-slate-700">
                {valorPercentual(opcao.percentual)}
              </strong>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function DonutSentimento({ segmentos }: { segmentos: { percentual: number; color: string }[] }) {
  const size = 132
  const stroke = 22
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0" aria-hidden>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#f1f5f9"
        strokeWidth={stroke}
      />
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {segmentos.map((seg, i) => {
          const dash = (seg.percentual / 100) * circumference
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${Math.max(0, circumference - dash)}`}
              strokeDashoffset={-offset}
            />
          )
          offset += dash
          return el
        })}
      </g>
    </svg>
  )
}

export default function RelatorioInsightsPage() {
  const params = useParams()
  const router = useRouter()
  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )

  const questionario = useRelatorioQuestionarioStore(
    (s) => s.questionarioPorId[questionarioId] ?? null,
  )
  const estatisticas = useRelatorioQuestionarioStore(
    (s) => s.estatisticasPorId[questionarioId] ?? null,
  )
  const loadingQuestionario = useRelatorioQuestionarioStore(
    (s) => s.loading[questionarioId]?.questionario === true,
  )
  const loadingEstatisticas = useRelatorioQuestionarioStore(
    (s) => s.loading[questionarioId]?.estatisticas === true && !s.carregado[questionarioId]?.estatisticas,
  )
  const erroQuestionario = useRelatorioQuestionarioStore(
    (s) => s.erro[questionarioId]?.questionario ?? null,
  )
  const erroEstatisticas = useRelatorioQuestionarioStore(
    (s) => s.erro[questionarioId]?.estatisticas ?? null,
  )
  const [insights, setInsights] = useState<InsightsRelatorioData | null>(null)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [erroInsights, setErroInsights] = useState<string | null>(null)
  const erro = erroQuestionario ?? erroEstatisticas ?? erroInsights
  const loading = loadingQuestionario || loadingEstatisticas || loadingInsights
  const [gerandoPdf, setGerandoPdf] = useState(false)
  const [sugestaoModal, setSugestaoModal] = useState<{ open: boolean; texto: string }>({
    open: false,
    texto: '',
  })
  const cabecalhoPdfRef = useRef<HTMLDivElement>(null)

  const enviosPainel = useMemo(() => {
    const convidadosRaw =
      questionario?.totalEnvios ??
      questionario?.maximoEnvios ??
      questionario?.empresa?.totalColaboradores
    const convidados =
      typeof convidadosRaw === 'number' && !Number.isNaN(convidadosRaw) ? convidadosRaw : 0
    const respondentes = estatisticas?.totalRespondentes ?? 0
    const naoRespondentes = convidados > 0 ? Math.max(0, convidados - respondentes) : 0
    const taxaResposta =
      convidados > 0 ? `${Math.round((respondentes / convidados) * 100)}%` : '—'
    return { convidados, respondentes, naoRespondentes, taxaResposta }
  }, [
    questionario?.totalEnvios,
    questionario?.maximoEnvios,
    questionario?.empresa?.totalColaboradores,
    estatisticas?.totalRespondentes,
  ])

  const outrosInsights = useMemo(() => {
    const valor = insights?.outrosInsights
    if (!valor) return [] as OutroInsight[]
    if (Array.isArray(valor)) return valor
    return []
  }, [insights?.outrosInsights])

  const distribuicaoSentimento = useMemo(
    () =>
      [...(insights?.sentimentoHoje?.distribuicao ?? [])].sort((a, b) =>
        compararSentimentoHojeMelhorPrimeiro(a.tipo, b.tipo),
      ),
    [insights?.sentimentoHoje?.distribuicao],
  )

  const segmentosDonut = useMemo(
    () =>
      distribuicaoSentimento.map((item) => ({
        percentual: percentualNumero(item.percentual),
        color: SENTIMENTO_HOJE_CORES[indiceSentimentoHoje(item.tipo)],
      })),
    [distribuicaoSentimento],
  )

  const sugestoesLista = useMemo(() => insights?.sugestoes ?? [], [insights?.sugestoes])

  const totalColaboradoresExposicao = useMemo(() => {
    const daApi = insights?.exposicaoAoRisco?.totalColaboradores
    if (typeof daApi === 'number' && daApi > 0) return daApi
    return enviosPainel.convidados > 0 ? enviosPainel.convidados : 0
  }, [insights?.exposicaoAoRisco?.totalColaboradores, enviosPainel.convidados])

  async function baixarPdf() {
    if (!cabecalhoPdfRef.current || gerandoPdf || !questionario) return
    setGerandoPdf(true)
    try {
      await baixarElementoComoPdfA4(
        cabecalhoPdfRef.current,
        nomeArquivoPdfRelatorio('insights', questionario.titulo, questionarioId),
      )
      toast.success('PDF baixado.')
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao gerar o PDF'))
    } finally {
      setGerandoPdf(false)
    }
  }

  async function carregarInsights(): Promise<string | null> {
    if (!questionarioId) return null
    setLoadingInsights(true)
    setErroInsights(null)
    try {
      const raw = await nextClient<InsightsRelatorioData | { data: InsightsRelatorioData }>(
        `/api/questionario/${questionarioId}/insights-relatorio`,
      )
      setInsights(extrairData(raw))
      return null
    } catch (e) {
      const msg = extrairMensagemErro(e, 'Erro ao carregar insights do relatório')
      setErroInsights(msg)
      setInsights(null)
      return msg
    } finally {
      setLoadingInsights(false)
    }
  }

  async function carregarTudo() {
    if (!questionarioId) return
    const store = useRelatorioQuestionarioStore.getState()
    await store.recarregarPaginaRelatorio(questionarioId)
    const errs = store.erro[questionarioId]
    if (errs?.questionario) {
      toast.danger(errs.questionario)
      return
    }
    if (errs?.estatisticas) {
      toast.danger(errs.estatisticas)
      return
    }
    const msgInsights = await carregarInsights()
    if (msgInsights) toast.danger(msgInsights)
  }

  useEffect(() => {
    if (!questionarioId) return
    setInsights(null)
    setErroInsights(null)
    void carregarTudo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionarioId])

  const bloquearRelatorioNaoFinalizado =
    !loading &&
    !erro &&
    questionario != null &&
    parseQuestionarioSituacao(questionario.status) !== QuestionarioSituacao.Finalizado

  useEffect(() => {
    if (!bloquearRelatorioNaoFinalizado) return
    toast.warning('O relatório só fica disponível após o questionário ser finalizado.')
    router.replace('/home')
  }, [bloquearRelatorioNaoFinalizado, router])

  if (bloquearRelatorioNaoFinalizado) {
    return <div className="min-h-dvh w-full bg-white" aria-hidden />
  }

  return (
    <div className="w-full min-w-0 p-4 sm:p-6" style={{ backgroundColor: colors.white }}>
      <div className="mx-auto w-full min-w-0 max-w-[1240px]">
        <div className="min-w-0 space-y-4 pb-6">
          {loading ? (
            <AppLoading
              text="Carregando insights..."
              className="flex w-full items-center justify-center gap-2 py-16"
              iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
            />
          ) : null}

          {!loading && erro ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{erro}</div>
          ) : null}

          {!loading && !erro && (!questionario || !estatisticas || !insights) ? (
            <button
              type="button"
              onClick={carregarTudo}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-black"
            >
              <RefreshCw size={14} />
              Tentar novamente
            </button>
          ) : null}

          {!loading && questionario && estatisticas && insights ? (
            <div ref={cabecalhoPdfRef} className="space-y-4">
              <RelatorioInsightsCabecalho
                questionario={questionario}
                estatisticas={estatisticas}
                gerandoPdf={gerandoPdf}
                onBaixarPdf={baixarPdf}
              />

              <div data-pdf-grid="insights-exposicao-linha" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <section className="rounded-xl border border-slate-200 bg-white lg:col-span-2">
                  <h2 className="px-4 pt-4 text-lg font-bold text-slate-900 sm:px-5 sm:pt-5">
                    Exposição ao Risco
                  </h2>
                  <div
                    data-pdf-grid="insights-exposicao-cols"
                    className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-3 sm:divide-y-0"
                  >
                    <div className="flex flex-col gap-2 px-4 py-5 sm:px-5">
                      <span
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500"
                        aria-hidden
                      >
                        <IconeExposicaoAoRisco className="size-[15px]" />
                      </span>
                      <p className="text-xs font-medium text-slate-500">Exposição ao Risco</p>
                      <p className="text-3xl font-bold leading-none text-slate-900 sm:text-[32px]">
                        {insights.exposicaoAoRisco?.exposicaoPotencialMedioPerdaAnoFormatado?.trim() ||
                          formatarReais(insights.exposicaoAoRisco?.exposicaoPotencialMedioPerdaAno)}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Potencial médio de perda/ano sem compliance de NR-1 para o seu total de{' '}
                        {totalColaboradoresExposicao > 0
                          ? `${totalColaboradoresExposicao} Colaboradores`
                          : 'Colaboradores'}
                      </p>
                    </div>
                    <div className="insights-col-divider relative flex flex-col gap-2 px-4 py-5 sm:py-5 sm:pr-5 sm:pl-6">
                      <span
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500"
                        aria-hidden
                      >
                        <IconeAutuacao className="size-[15px]" />
                      </span>
                      <p className="text-xs font-medium text-slate-500">Autuação Máxima</p>
                      <p className="text-2xl font-bold leading-none text-slate-900">
                        {formatarReais(insights.exposicaoAoRisco?.autuacaoMaxima)}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Valor da autuação máxima por colaborador em caso de não compliance com a NR1
                      </p>
                    </div>
                    <div className="insights-col-divider relative flex flex-col gap-2 px-4 py-5 sm:py-5 sm:pr-5 sm:pl-6">
                      <span
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500"
                        aria-hidden
                      >
                        <IconeAutuacao className="size-[15px]" />
                      </span>
                      <p className="text-xs font-medium text-slate-500">Autuação Mínima</p>
                      <p className="text-2xl font-bold leading-none text-slate-900">
                        {formatarReais(insights.exposicaoAoRisco?.autuacaoMinima)}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Valor da autuação mínima por colaborador em caso de não compliance com a NR1
                      </p>
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <h2 className="text-lg font-bold text-slate-900">Gestão Emocional</h2>
                  <div
                    data-pdf-grid="insights-sentimento-linha"
                    className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center"
                  >
                    <DonutSentimento segmentos={segmentosDonut} />
                    <div className="min-w-0 flex-1 overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs text-slate-500 bg-[#F5F5F5]">
                            <th className="pb-.5 pt-.5 font-medium">{" "}</th>
                            <th className="pb-.5 pt-.5 font-medium">Colabs</th>
                            <th className="pb-.5 pt-.5 font-medium text-right">%</th>
                          </tr>
                        </thead>
                        <tbody>
                          {distribuicaoSentimento.length === 0 ? (
                            <tr>
                              <td colSpan={3} className="py-2 text-sm text-slate-500">
                                Sem dados de sentimento.
                              </td>
                            </tr>
                          ) : (
                            distribuicaoSentimento.map((item, idx) => {
                              const moodIdx = indiceSentimentoHoje(item.tipo)
                              const Icon = SENTIMENTO_HOJE_ICONES[moodIdx]
                              return (
                                <tr key={`${item.tipo ?? 'sent'}-${idx}`} className="border-t border-slate-100">
                                  <td className="py-2 pr-2">
                                    <div className="flex items-center gap-2">
                                      <Icon
                                        size={22}
                                        strokeWidth={2}
                                        className="shrink-0"
                                        style={{ color: SENTIMENTO_HOJE_CORES[moodIdx] }}
                                        aria-hidden
                                      />
                                      <span className="text-sm font-medium text-slate-800">
                                        {item.tipo?.trim() || '—'}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-2 pr-3 tabular-nums text-slate-800">{item.total ?? 0}</td>
                                  <td className="py-2 tabular-nums font-medium text-slate-800">
                                    {valorPercentual(item.percentual)}
                                  </td>
                                </tr>
                              )
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              </div>

              <section className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-6">
                <div className="flex items-start gap-2">
                  <div className="min-w-0">
                    <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Distribuição</h2>
                    <p className="mt-1 text-xs text-slate-500">Distribuição por recortes relevantes</p>
                  </div>
                </div>
                <div
                  data-pdf-grid="insights-distribuicao"
                  className="mt-5 grid min-w-0 grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                >
                  {outrosInsights.length === 0 ? (
                    <p className="text-sm text-slate-500">Sem dados adicionais.</p>
                  ) : (
                    outrosInsights.map((insight, idx) => (
                      <BlocoDistribuicaoInsight
                        key={insight.perguntaId ?? `${insight.descricao}-${idx}`}
                        insight={insight}
                        indice={idx}
                      />
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex items-start gap-2">
                  <div className="min-w-0">
                    <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Comentários</h2>
                    <p className="mt-1 text-xs text-slate-500">Comentários dos seus colaboradores</p>
                  </div>
                </div>
                <div
                  data-pdf-grid="insights-comentarios"
                  className="mt-4 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3"
                >
                  {sugestoesLista.map((sugestao, idx) => {
                    const textoCompleto = textoDaSugestao(sugestao)
                    const { preview, expandir } = previewSugestao(textoCompleto)
                    return (
                      <article
                        key={`sugestao-${idx}`}
                        className="flex h-full min-h-[140px] flex-col rounded-lg border border-slate-100 bg-slate-50/30 px-3 py-3"
                      >
                        <p className="min-h-0 flex-1 line-clamp-6 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-700">
                          {preview || '—'}
                        </p>
                        {expandir ? (
                          <button
                            type="button"
                            className="mt-3 cursor-pointer text-left text-sm font-normal text-[#2563eb] hover:underline"
                            onClick={() => setSugestaoModal({ open: true, texto: textoCompleto })}
                          >
                            Ver Comentário completo
                          </button>
                        ) : null}
                      </article>
                    )
                  })}
                  {sugestoesLista.length === 0 && (
                    <p className="text-sm text-slate-500">Nenhum comentário disponível.</p>
                  )}
                </div>
                {sugestoesLista.length > 0 ? (
                  <button
                    type="button"
                    data-pdf-exclude
                    className="mt-4 inline-flex items-center gap-1 rounded-md px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                    style={{ backgroundColor: colors.blueButton }}
                    onClick={() =>
                      router.push(`/relatorio/${encodeURIComponent(questionarioId)}/insights/comentarios`)
                    }
                  >
                    Ver todos <ArrowRight size={16} />
                  </button>
                ) : null}
              </section>
              <footer className="px-2 py-6 text-slate-800 sm:px-6 sm:py-7">
                <div
                  aria-hidden
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#BDBDBD] text-[8px] font-semibold tracking-[0.08em] text-white "
                >
                  SENTIA
                </div>
                <p className="mt-3 max-w-[320px] text-[12px] font-medium leading-snug sm:text-xs">
                  Sentia é a sua plataforma especializada em adequação das empresas à normativa do Governo do Brasil NR-1 de modo simples e prático colhendo insights valiosos dos seus colaboradores.
                </p>
                <p className="mt-2 max-w-[350px] wrap-break-word text-[12px] leading-snug sm:text-xs">
                  CNPJ 62.883.126/0001-09 | Rua Pais Leme, 215 - Pinheiros São Paulo - SP. 05424-150
                </p>
                <p className="mt-1 text-[12px] leading-snug sm:text-xs">© {new Date().getFullYear()} Sentia. Todos os direitos reservados.</p>
                <p className="mt-1 text-[12px] leading-snug sm:text-xs">
                  Criado com <span className="text-pink-500">♥</span> pelo time da Sentia
                </p>
              </footer>
            </div>
          ) : null}

        </div>

        <Modal
          isOpen={sugestaoModal.open}
          onOpenChange={(open) => {
            if (!open) setSugestaoModal((s) => ({ ...s, open: false }))
          }}
        >
          <Modal.Backdrop>
            <Modal.Container>
              <Modal.Dialog className="relative flex max-h-[85vh] w-full max-w-md flex-col rounded-lg border border-slate-200 bg-white p-5 pt-11 shadow-[0_8px_30px_rgba(15,23,42,0.12)]">
                <button
                  type="button"
                  onClick={() => setSugestaoModal((s) => ({ ...s, open: false }))}
                  className="absolute right-4 top-3 cursor-pointer text-sm font-normal text-slate-500 transition-colors hover:text-slate-800"
                >
                  Fechar
                </button>
                <Modal.Body className="max-h-[min(70vh,32rem)] overflow-y-auto px-0 py-0">
                  <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-700">
                    {sugestaoModal.texto}
                  </p>
                </Modal.Body>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>

      </div>
    </div>
  )
}
