'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Blocks, ChartNoAxesColumnIncreasing, ChartNoAxesCombined, Download, Paperclip, RefreshCw, Users } from 'lucide-react'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { toast } from '@heroui/react'
import { extrairMensagemErro } from '@/app/service/error'

type InsightLinha = {
  dimensao?: string
  nome?: string
  descricao?: string
  mediaScore?: number | string
  risco?: string
}

type DepartamentoLinha = {
  departamento?: string
  nome?: string
  totalRespostas?: number
  respondentes?: number
  mediaScore?: number | string
  risco?: string
}

type OutroInsightOpcao = {
  descricao?: string
  total?: number
  percentual?: number
}

type OutroInsight = {
  perguntaId?: string
  descricao?: string
  totalRespostas?: number
  opcoes?: OutroInsightOpcao[]
}

type Sugestao = {
  valor?: string
}

type EstatisticasResponse = {
  questionarioId: string
  totalRespondentes: number
  outrosInsights?: OutroInsight[] | Record<string, unknown>
  porSecao?: InsightLinha[]
  porDepartamento?: {
    departamentos?: DepartamentoLinha[]
    mediaGeral?: number | string
    riscoGeral?: string
  }
  sugestoes?: Sugestao[] | string[]
}

type QuestionarioDetalhe = {
  id?: string
  createdBy?: string
  titulo?: string
  dataFim?: string | Date | null
  totalEnvios?: number
  empresa?: {
    nomeFantasia?: string | null
    razaoSocial?: string
  } | null
  responsavel?: {
    nome?: string
    email?: string
  } | null
}

type ResumosResponse = {
  colaborador?: {
    resumo?: string
    acoesRecomendadas?: string[]
  }
  departamento?: {
    resumo?: string
  }
}

type RawResumosResponse = {
  colaborador?: {
    resumo?: string
    acoesRecomendadas?: string[] | string
  }
  departamento?: {
    resumo?: string
  }
}

function riscoStyle(risco?: string) {
  const key = (risco ?? '').toLowerCase()
  if (key.includes('baixo')) return 'bg-emerald-100 text-emerald-700'
  if (key.includes('moderado')) return 'bg-amber-100 text-amber-700'
  if (key.includes('grave')) return 'bg-orange-100 text-orange-700'
  if (key.includes('cr') || key.includes('alto')) return 'bg-rose-100 text-rose-700'
  return 'bg-gray-100 text-gray-700'
}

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

function valorNumero(valor: unknown): string {
  if (typeof valor === 'number') return valor.toFixed(2).replace('.', ',')
  if (typeof valor === 'string') return valor
  return '—'
}

function textoSeguro(valor: unknown, fallback = '—'): string {
  if (typeof valor === 'string') return valor
  if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor)
  if (valor == null) return fallback
  if (typeof valor === 'object' && 'valor' in (valor as Record<string, unknown>)) {
    const interno = (valor as Record<string, unknown>).valor
    if (typeof interno === 'string' || typeof interno === 'number' || typeof interno === 'boolean') {
      return String(interno)
    }
  }
  try {
    return JSON.stringify(valor)
  } catch {
    return fallback
  }
}

function extrairData<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

function limparMarkdownBasico(texto: string): string {
  return texto
    .replace(/\*\*/g, '')
    .replace(/\r/g, '')
    .trim()
}

function normalizarAcoes(acoes?: string[] | string): string[] {
  if (Array.isArray(acoes)) {
    return acoes.map((item) => limparMarkdownBasico(item)).filter(Boolean)
  }
  if (typeof acoes === 'string') {
    return acoes
      .split(/\n{2,}|\n/)
      .map((item) => limparMarkdownBasico(item))
      .filter(Boolean)
  }
  return []
}

function normalizarResumos(payload: RawResumosResponse): ResumosResponse {
  return {
    colaborador: {
      resumo: payload.colaborador?.resumo,
      acoesRecomendadas: normalizarAcoes(payload.colaborador?.acoesRecomendadas),
    },
    departamento: {
      resumo: payload.departamento?.resumo,
    },
  }
}

function formatarDataCabecalho(valor?: string | Date | null): string {
  if (!valor) return '—'
  const date = new Date(valor)
  if (Number.isNaN(date.getTime())) return '—'
  return date
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase()
}

export default function RelatorioPage() {
  const params = useParams()
  const router = useRouter()
  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )

  const [dados, setDados] = useState<EstatisticasResponse | null>(null)
  const [questionario, setQuestionario] = useState<QuestionarioDetalhe | null>(null)
  const [resumos, setResumos] = useState<ResumosResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [loadingResumo, setLoadingResumo] = useState(false)

  async function carregarTudo() {
    if (!questionarioId) return
    setLoading(true)
    setErro(null)
    try {
      const [estatisticas, detalheQuestionario] = await Promise.all([
        nextClient<EstatisticasResponse | { data: EstatisticasResponse }>(
          `/api/questionario/${encodeURIComponent(questionarioId)}/estatisticas`,
        ),
        nextClient<QuestionarioDetalhe | { data: QuestionarioDetalhe }>(
          `/api/questionario/${encodeURIComponent(questionarioId)}`,
        ),
      ])

      setDados(extrairData(estatisticas))
      setQuestionario(extrairData(detalheQuestionario))
    } catch (e) {
      const msg = extrairMensagemErro(e, 'Erro ao carregar estatísticas')
      setErro(msg)
      toast.danger(msg)
      setDados(null)
      setQuestionario(null)
    } finally {
      setLoading(false)
    }
  }

  async function carregarResumosIA() {
    if (!questionarioId) return
    setLoadingResumo(true)
    try {
      const data = await nextClient<RawResumosResponse | { data: RawResumosResponse }>(
        `/api/questionario/${encodeURIComponent(questionarioId)}/gerar-resumos-completos`,
        { method: 'POST' },
      )
      setResumos(normalizarResumos(extrairData(data)))
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao gerar resumos da IA'))
      setResumos(null)
    } finally {
      setLoadingResumo(false)
    }
  }

  useEffect(() => {
    carregarTudo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionarioId])

  useEffect(() => {
    if (dados) carregarResumosIA()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dados?.questionarioId])

  const outrosInsights = useMemo(() => {
    const valor = dados?.outrosInsights
    if (!valor) return [] as OutroInsight[]
    if (Array.isArray(valor)) return valor
    return []
  }, [dados?.outrosInsights])

  return (
    <div className="w-full h-full overflow-auto p-6" style={{ backgroundColor: colors.white }}>
      <div className="mx-auto w-full max-w-[1240px]">
        <button
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium hover:opacity-80"
          onClick={() => router.back()}
          style={{ color: colors.grayText }}
        >
          <ArrowLeft size={16} />
          Voltar
        </button>

        <div className="mb-4 grid grid-cols-6 gap-6 rounded-xl border border-slate-100 bg-slate-100 p-5">
          <div>
            <p className="mb-1 text-xs text-slate-500">Título:</p>
            <p className="text-2xl font-bold leading-tight text-slate-900">
              {loading
                ? 'Carregando...'
                : textoSeguro(questionario?.titulo, '—')}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs text-slate-500">Empresa:</p>
            <p className="text-xl font-semibold text-slate-900">
              {textoSeguro(questionario?.empresa?.razaoSocial)}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs text-slate-500">Responsável:</p>
            <p className="text-base font-semibold text-slate-900">
              {textoSeguro(questionario?.responsavel?.nome, '—')}
            </p>
            <p className="text-xs text-slate-500">{textoSeguro(questionario?.responsavel?.email, '')}</p>
          </div>
          <div>
            <p className="mb-1 text-xs text-slate-500">Finalizado em:</p>
            <p className="text-xl font-semibold text-slate-900">
              {formatarDataCabecalho(questionario?.dataFim)}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs text-slate-500">Respondentes:</p>
            <p className="text-xl font-semibold text-slate-900">
              {dados?.totalRespondentes ?? questionario?.totalEnvios ?? 0} respostas
            </p>
          </div>
          <div className="flex items-start justify-end">
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              title="Baixar relatório"
            >
              <Download size={14} />
            </button>
          </div>
        </div>

        {erro && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        {loading ? (
          <p className="text-sm" style={{ color: colors.grayText }}>Carregando relatório...</p>
        ) : !dados ? (
          <button
            onClick={carregarTudo}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <RefreshCw size={14} />
            Tentar novamente
          </button>
        ) : (
          <div className="space-y-4 pb-6">
            <section className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <Users size={16} />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">Insights por Colaborador</h2>
                  <p className="mt-1 text-xs text-slate-500">Resultados por dimensão na segmentação dos Colaboradores</p>
                </div>
              </div>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="rounded-lg border border-slate-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-slate-50 text-left text-xs uppercase text-slate-500">
                        <th className="w-10 px-2 py-2"></th>
                        <th className="px-3 py-2">Dimensão</th>
                        <th className="w-24 px-3 py-2">Score</th>
                        <th className="w-28 px-3 py-2">Risco</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dados.porSecao ?? []).map((item, idx) => (
                        <tr key={`${item.descricao ?? 'item'}-${idx}`} className="border-b last:border-none">
                          <td className="px-2 py-3 text-xl font-medium text-slate-900">{idx + 1}</td>
                          <td className="px-3 py-2">
                            <p className="text-lg font-medium leading-tight text-slate-900">{textoSeguro(item.descricao, '—')}</p>
                            <p className="text-xs text-slate-500">
                              {item.dimensao && item.dimensao !== item.descricao ? textoSeguro(item.dimensao, '') : ''}
                            </p>
                          </td>
                          <td className="px-3 py-2 text-lg text-black">{valorNumero(item.mediaScore)}</td>
                          <td className="px-3 py-2">
                            <span className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(item.risco)}`}>
                              {textoSeguro(item.risco, '—')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-lg bg-sky-50 p-4">
                  <h3 className="mb-2 text-lg font-bold text-blue-700">Resumo</h3>
                  <p className="whitespace-pre-wrap text-sm text-slate-700">
                    {resumos?.colaborador?.resumo ??
                      (loadingResumo ? 'Gerando resumo da IA...' : 'Resumo não disponível.')}
                  </p>

                  <h4 className="mb-2 mt-4 text-base font-bold text-blue-700">Ações recomendadas</h4>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {(resumos?.colaborador?.acoesRecomendadas ?? []).map((acao, idx) => (
                      <li key={`${acao}-${idx}`}>{acao}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <Blocks size={16} />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">Insights por departamento</h2>
                  <p className="mt-1 text-xs text-slate-500">Resultados por dimensão na segmentação por departamento</p>
                </div>
              </div>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="rounded-lg border border-slate-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-slate-50 text-left text-xs uppercase text-slate-500">
                        <th className="px-3 py-2">Departamento</th>
                        <th className="px-3 py-2">Respondentes</th>
                        <th className="px-3 py-2">Score</th>
                        <th className="px-3 py-2">Risco</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dados.porDepartamento?.departamentos ?? []).map((item, idx) => (
                        <tr key={`${item.departamento ?? item.nome ?? 'depto'}-${idx}`} className="border-b last:border-none">
                          <td className="px-3 py-2 font-medium text-slate-900">{textoSeguro(item.departamento ?? item.nome, '—')}</td>
                          <td className="px-3 py-2 text-black">{item.totalRespostas ?? item.respondentes ?? 0}</td>
                          <td className="px-3 py-2 text-black">{valorNumero(item.mediaScore)}</td>
                          <td className="px-3 py-2">
                            <span className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(item.risco)}`}>
                              {textoSeguro(item.risco, '—')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-lg bg-sky-50 p-4">
                  <h3 className="mb-2 text-lg font-bold text-blue-700">Resumo</h3>
                  <p className="whitespace-pre-wrap text-sm text-slate-700">
                    {resumos?.departamento?.resumo ??
                      (loadingResumo ? 'Gerando resumo da IA...' : 'Resumo não disponível.')}
                  </p>
                  <p className="mt-4 text-sm text-slate-700">
                    Média geral: <strong>{valorNumero(dados.porDepartamento?.mediaGeral)}</strong>
                  </p>
                  <p className="text-sm text-slate-700">
                    Risco geral:{' '}
                    <span className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(dados.porDepartamento?.riscoGeral)}`}>
                      {textoSeguro(dados.porDepartamento?.riscoGeral, '—')}
                    </span>
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/40 p-6">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <ChartNoAxesCombined size={16}/>
                </span>
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">Outros Insights</h2>
                  <p className="mt-1 text-xs text-slate-500">Distribuição por recortes relevantes</p>
                </div>
              </div>
              <div className="mt-5 grid gap-x-5 gap-y-6 md:grid-cols-2 lg:grid-cols-5">
                {outrosInsights.length === 0 && (
                  <p className="text-sm text-slate-500">Sem dados adicionais.</p>
                )}
                {outrosInsights.map((insight, idx) => (
                  <div key={insight.perguntaId ?? `${insight.descricao}-${idx}`} className="min-w-0">
                    <p
                      className="truncate border-b border-slate-200 pb-2 text-base font-semibold text-slate-900"
                      title={textoSeguro(insight.descricao, 'Pergunta')}
                    >
                      {textoSeguro(insight.descricao, 'Pergunta')}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                      {(insight.opcoes ?? []).map((opcao, opcaoIdx) => (
                        <li key={`${insight.perguntaId ?? idx}-${opcao.descricao ?? opcaoIdx}`} className="grid grid-cols-[1fr_auto] items-center gap-2">
                          <div className="relative h-5 overflow-hidden rounded-[2px] bg-slate-100">
                            <div
                              className="absolute inset-y-0 left-0 rounded-[2px] bg-slate-200"
                              style={{ width: `${percentualNumero(opcao.percentual)}%` }}
                            />
                            <span className="relative z-10 block truncate px-1.5 py-[2px] text-xs font-medium text-slate-800">
                              {textoSeguro(opcao.descricao, '—')}
                            </span>
                          </div>
                          <strong className="text-xs tabular-nums text-slate-600">
                            {valorPercentual(opcao.percentual)}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <Paperclip size={16}/>
                </span>
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">Sugestões</h2>
                  <p className="mt-1 text-xs text-slate-500">Sugestões dos colaboradores</p>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {(dados.sugestoes ?? []).map((sugestao, idx) => (
                  <article key={`${sugestao}-${idx}`} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
                    {textoSeguro(typeof sugestao === 'object' && sugestao !== null ? sugestao.valor : sugestao, '—')}
                  </article>
                ))}
                {(dados.sugestoes ?? []).length === 0 && (
                  <p className="text-sm text-slate-500">Nenhuma sugestão disponível.</p>
                )}
              </div>
            </section>

            <footer className="px-6 py-10 text-slate-800">
              <h3 className="text-4xl font-bold leading-none">Sentia.</h3>
              <p className="mt-4 max-w-4xl text-1xl font-semibold leading-relaxed">
                Sentia é a sua plataforma especializada em adequação das empresas à normativa do
                Governo do Brasil NR-1 de modo simples e prático colhendo insights valiosos dos
                seus colaboradores.
              </p>
              <p className="mt-4 text-1xl">
                CNPJ 62.883.126/0001-09 | Rua Pais Leme, 215 - Pinheiros São Paulo - SP.
                05424-150
              </p>
              <p className="mt-2 text-1xl">© 2025 Sentia. Todos os direitos reservados.</p>
              <p className="mt-1 text-1xl">
                Criado com <span className="text-pink-500">♥</span> pelo time da Sentia
              </p>
            </footer>
          </div>
        )}
      </div>
    </div>
  )
}
