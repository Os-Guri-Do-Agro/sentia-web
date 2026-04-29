'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Blocks, ChartNoAxesCombined, Download, Loader2, Paperclip, RefreshCw, Users } from 'lucide-react'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import { Modal, toast } from '@heroui/react'
import { extrairMensagemErro } from '@/app/service/error'
import { formatQuestionarioDataListaPtBR } from '@/app/service/questionarioDataFormat'
import AppLoading from '@/app/components/ui/appLoading'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'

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
  status?: string | null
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

function renderResumoComNegrito(texto: string) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g)
  return partes.map((parte, idx) => {
    if (parte.startsWith('**') && parte.endsWith('**')) {
      return (
        <strong key={`resumo-bold-${idx}`}>
          {parte.slice(2, -2)}
        </strong>
      )
    }
    return <span key={`resumo-text-${idx}`}>{parte}</span>
  })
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

function iniciaisNome(nome?: string | null): string {
  if (!nome?.trim()) return ''
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return ''
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}

function formatarDataCabecalho(valor?: string | Date | null): string {
  if (!valor) return '—'
  if (typeof valor === 'string') {
    return formatQuestionarioDataListaPtBR(valor)
  }
  const date = new Date(valor)
  if (Number.isNaN(date.getTime())) return '—'
  return date
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase()
}

/** Acima disso (ou muitas linhas) exibimos “Ver comentário completo”. */
const SUGESTAO_PREVIEW_MAX_CHARS = 200
const SUGESTAO_PREVIEW_MAX_LINHAS = 6

function textoDaSugestao(s: Sugestao | string): string {
  if (typeof s === 'string') return s.trim()
  if (s && typeof s === 'object' && s !== null && typeof s.valor === 'string') return s.valor.trim()
  return ''
}

function previewSugestao(textoCompleto: string): { preview: string; expandir: boolean } {
  const linhas = textoCompleto.split(/\r?\n/)
  const muitoLongo =
    textoCompleto.length > SUGESTAO_PREVIEW_MAX_CHARS || linhas.length > SUGESTAO_PREVIEW_MAX_LINHAS
  if (!muitoLongo) {
    return { preview: textoCompleto, expandir: false }
  }
  let preview: string
  if (textoCompleto.length > SUGESTAO_PREVIEW_MAX_CHARS) {
    const corte = textoCompleto.slice(0, SUGESTAO_PREVIEW_MAX_CHARS).trimEnd()
    preview = `${corte.endsWith('…') ? corte.slice(0, -1) : corte}…`
  } else {
    preview = `${linhas.slice(0, SUGESTAO_PREVIEW_MAX_LINHAS).join('\n').trimEnd()}…`
  }
  return { preview, expandir: true }
}

function partesTituloCorpoSugestao(texto: string): { titulo: string | null; corpo: string } {
  const trimmed = texto.trim()
  const m = trimmed.match(/^[^\n\r]+/)
  const primeira = m ? limparMarkdownBasico(m[0].trim()) : ''
  const resto = m ? trimmed.slice(m[0].length).replace(/^\r?\n+/, '').trim() : trimmed

  const pareceTitulo =
    primeira.length > 0 &&
    primeira.length <= 180 &&
    resto.length > 0 &&
    (primeira.endsWith(':') || /^Resumo\b/i.test(primeira))

  if (pareceTitulo) {
    return { titulo: primeira, corpo: resto }
  }
  return { titulo: null, corpo: trimmed }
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
  const [gerandoPdf, setGerandoPdf] = useState(false)
  const [sugestaoModal, setSugestaoModal] = useState<{ open: boolean; texto: string }>({
    open: false,
    texto: '',
  })
  const relatorioPdfRef = useRef<HTMLDivElement>(null)

  async function baixarPdf() {
    if (!relatorioPdfRef.current || gerandoPdf || !dados) return
    setGerandoPdf(true)
    try {
      const alvo = relatorioPdfRef.current
      await baixarElementoComoPdfA4(alvo, questionario?.titulo ?? `relatorio-${questionarioId}`)
      toast.success('PDF baixado.')
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao gerar o PDF'))
    } finally {
      setGerandoPdf(false)
    }
  }

  async function carregarTudo() {
    if (!questionarioId) return
    setLoading(true)
    setErro(null)
    try {
      const [estatisticas, detalheQuestionario] = await Promise.all([
        nextClient<EstatisticasResponse | { data: EstatisticasResponse }>(
          `/api/questionario/${questionarioId}/estatisticas`,
        ),
        nextClient<QuestionarioDetalhe | { data: QuestionarioDetalhe }>(
          `/api/questionario/${questionarioId}`,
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
        `/api/questionario/${questionarioId}/gerar-resumos-completos`,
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
    if (!dados?.questionarioId) return
    const situacao = parseQuestionarioSituacao(questionario?.status)
    if (situacao !== QuestionarioSituacao.Finalizado) {
      setResumos(null)
      setLoadingResumo(false)
      return
    }
    void carregarResumosIA()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dados?.questionarioId, questionario?.status])

  const outrosInsights = useMemo(() => {
    const valor = dados?.outrosInsights
    if (!valor) return [] as OutroInsight[]
    if (Array.isArray(valor)) return valor
    return []
  }, [dados?.outrosInsights])

  const questionarioFinalizado = useMemo(
    () => parseQuestionarioSituacao(questionario?.status) === QuestionarioSituacao.Finalizado,
    [questionario?.status],
  )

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

  const sugestaoModalPartes = useMemo(
    () => partesTituloCorpoSugestao(sugestaoModal.texto),
    [sugestaoModal.texto],
  )

  const textoResumoIAAposFinalizar =
    'O resumo e as ações recomendadas geradas pela IA serão disponibilizados quando o questionário for finalizado.'

  if (bloquearRelatorioNaoFinalizado) {
    return <div className="min-h-dvh w-full bg-white" aria-hidden />
  }

  return (
    <div className="w-full min-w-0 h-full overflow-auto p-4 sm:p-6" style={{ backgroundColor: colors.white }}>
      <div className="mx-auto w-full min-w-0 max-w-[1240px]">
        <header className="mb-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <button
            type="button"
            className="justify-self-start inline-flex items-center gap-2 text-[18px] font-medium hover:opacity-80 hover:cursor-pointer"
            onClick={() => router.back()}
            style={{ color: colors.grayText }}
          >
            <ArrowLeft size={22} aria-hidden />
            Voltar
          </button>
          <h1 className="col-start-2 text-center text-[30px] ">
            <span className="font-bold" style={{ color: colors.black }}>
              Sentia.
            </span>
            <span className="font-normal" style={{ color: colors.grayMuted }}>
              {' '}
              Relatório
            </span>
          </h1>
          <span className="hidden sm:block" aria-hidden />
        </header>

        <div ref={relatorioPdfRef} className="min-w-0">
        <div
          className="mb-4 min-w-0 overflow-x-auto rounded-2xl p-5 sm:p-6"
          style={{ backgroundColor: '#EDF3FD' }}
        >
          <div className="flex min-w-0 flex-col gap-5 lg:flex-row lg:items-center lg:gap-2">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,1.6fr)_auto_auto] lg:items-start lg:gap-4 xl:gap-6">
              <div className="min-w-0 lg:col-span-1">
                <p className="mb-1.5 whitespace-nowrap text-xs font-medium" style={{ color: colors.grayText }}>
                  Título:
                </p>
                <p
                  className="truncate text-base font-bold leading-snug sm:text-lg"
                  style={{ color: colors.black }}
                  title={!loading && questionario?.titulo ? questionario.titulo : undefined}
                >
                  {loading
                    ? 'Carregando...'
                    : questionario?.titulo
                      ? `“${questionario.titulo}”`
                      : '—'}
                </p>
              </div>
              <div className="min-w-0">
                <p className="mb-1.5 whitespace-nowrap text-xs font-medium" style={{ color: colors.grayText }}>
                  Empresa:
                </p>
                <div className="flex min-w-0 flex-nowrap items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: colors.blue }}
                    aria-hidden
                  >
                    {(questionario?.empresa?.nomeFantasia?.trim() ||
                      questionario?.empresa?.razaoSocial?.trim() ||
                      '?')
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>
                  <p
                    className="min-w-0 truncate font-bold leading-tight"
                    style={{ color: colors.black }}
                    title={
                      questionario?.empresa?.nomeFantasia?.trim() ||
                      questionario?.empresa?.razaoSocial?.trim() ||
                      undefined
                    }
                  >
                    {questionario?.empresa?.nomeFantasia?.trim() ||
                      questionario?.empresa?.razaoSocial?.trim() ||
                      '—'}
                  </p>
                </div>
              </div>
              <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                <p className="mb-1.5 whitespace-nowrap text-xs font-medium" style={{ color: colors.grayText }}>
                  Responsável:
                </p>
                <div className="flex min-w-0 flex-nowrap items-center gap-2.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: colors.pinkLight,
                      color: colors.pinkText,
                    }}
                  >
                    {loading ? '…' : iniciaisNome(questionario?.responsavel?.nome) || '—'}
                  </div>
                  <div className="min-w-0 overflow-hidden">
                    <p
                      className="truncate font-bold leading-tight"
                      style={{ color: colors.black }}
                      title={!loading && questionario?.responsavel?.nome?.trim() ? questionario.responsavel.nome : undefined}
                    >
                      {loading ? 'Carregando...' : questionario?.responsavel?.nome ?? '—'}
                    </p>
                    <p
                      className="mt-0.5 truncate text-xs whitespace-nowrap"
                      style={{ color: colors.grayText }}
                      title={
                        !loading && questionario?.responsavel?.email?.trim()
                          ? questionario.responsavel.email
                          : undefined
                      }
                    >
                      {loading ? '' : questionario?.responsavel?.email ?? ''}
                    </p>
                  </div>
                </div>
              </div>
              <div className="min-w-0">
                <p className="mb-1.5 whitespace-nowrap text-xs font-medium" style={{ color: colors.grayText }}>
                  Finalizado em:
                </p>
                <p className="truncate whitespace-nowrap font-bold" style={{ color: colors.black }}>
                  {formatarDataCabecalho(questionario?.dataFim)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="mb-1.5 whitespace-nowrap text-xs font-medium" style={{ color: colors.grayText }}>
                  Respondentes:
                </p>
                <p className="truncate whitespace-nowrap font-bold" style={{ color: colors.black }}>
                  {dados?.totalRespondentes ?? 0} respostas
                </p>
              </div>
            </div>
            <button
              type="button"
              data-pdf-exclude
              disabled={loading || !dados || gerandoPdf}
              onClick={baixarPdf}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-full border bg-white text-slate-500 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 lg:self-center"
              style={{ borderColor: colors.grayLight }}
              title="Baixar relatório em PDF"
            >
              {gerandoPdf ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            </button>
          </div>
        </div>

        {erro && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        {loading ? (
          <AppLoading
            text="Carregando relatório..."
            className="flex w-full items-center gap-2 py-2"
            iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
          />
        ) : !dados ? (
          <button
            onClick={carregarTudo}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-black"
          >
            <RefreshCw size={14} />
            Tentar novamente
          </button>
        ) : (
          <div className="space-y-4 pb-6">
            <section className="rounded-xl border border-slate-200 p-3 sm:p-4">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <Users size={16} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Insights por Colaborador</h2>
                  <p className="mt-1 text-xs text-slate-500">Resultados por dimensão na segmentação dos Colaboradores</p>
                </div>
              </div>
              <div className="mt-3 grid min-w-0 items-start gap-4 lg:grid-cols-2">
                <div className="min-w-0 max-w-full self-start overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full max-sm:min-w-[520px] text-sm">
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
                          <td className="px-2 py-3 text-base font-medium text-slate-900 sm:px-3 sm:text-[17px]">{idx + 1}</td>
                          <td className="min-w-0 px-2 py-2 sm:px-3">
                            <p
                              className="break-words text-sm font-medium leading-tight text-slate-900 sm:text-[17px]"
                              title={item.nome?.trim() ? item.nome : undefined}
                            >
                              {item.nome}
                            </p>
                            <p
                              className="break-words text-[12px] text-slate-500"
                              title={item.descricao?.trim() ? item.descricao : undefined}
                            >
                              {item.descricao ?? ''}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2 text-sm text-black sm:px-3 sm:text-[15px]">{valorNumero(item.mediaScore)}</td>
                          <td className="px-2 py-2 sm:px-3">
                            <span className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(item.risco)}`}>
                              {item.risco}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="min-w-0 rounded-lg bg-[#EDF3FD] p-3 sm:p-4">
                  <h3 className="mb-2 text-lg font-bold text-[#306ED0]">Resumo</h3>
                  <p className="whitespace-pre-wrap text-sm text-slate-700">
                    {resumos?.colaborador?.resumo?.trim()
                      ? renderResumoComNegrito(resumos.colaborador.resumo)
                      : !questionarioFinalizado
                        ? textoResumoIAAposFinalizar
                        : loadingResumo
                          ? 'Gerando resumo da IA...'
                          : 'Resumo não disponível.'}
                  </p>

                  <h4 className="mb-2 mt-4 text-base font-bold text-[#306ED0]">Ações recomendadas</h4>
                  {(resumos?.colaborador?.acoesRecomendadas ?? []).length > 0 ? (
                    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                      {(resumos?.colaborador?.acoesRecomendadas ?? []).map((acao, idx) => (
                        <li key={`${acao}-${idx}`}>{acao}</li>
                      ))}
                    </ul>
                  ) : !questionarioFinalizado ? (
                    <p className="text-sm text-slate-700">{textoResumoIAAposFinalizar}</p>
                  ) : loadingResumo ? (
                    <p className="text-sm text-slate-700">Gerando ações recomendadas…</p>
                  ) : (
                    <p className="text-sm text-slate-500">Nenhuma ação recomendada disponível.</p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 p-3 sm:p-4">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <Blocks size={16} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Insights por departamento</h2>
                  <p className="mt-1 text-xs text-slate-500">Resultados por dimensão na segmentação por departamento</p>
                </div>
              </div>
              <div className="mt-3 grid min-w-0 items-start gap-4 lg:grid-cols-2">
                <div className="min-w-0 max-w-full self-start overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full max-sm:min-w-[480px] text-sm">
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
                          <td
                            className="min-w-0 max-w-[200px] break-words px-2 py-2 text-sm font-medium text-slate-900 sm:max-w-none sm:px-3 sm:text-[15px]"
                            title={(item.nome ?? item.departamento)?.trim() || undefined}
                          >
                            {item.nome}
                          </td>
                          <td className="whitespace-nowrap px-2 py-2 text-sm text-black sm:px-3 sm:text-[15px]">{item.totalRespostas ?? item.respondentes ?? 0}</td>
                          <td className="whitespace-nowrap px-2 py-2 text-sm text-black sm:px-3 sm:text-[15px]">{valorNumero(item.mediaScore)}</td>
                          <td className="px-2 py-2 sm:px-3">
                            <span className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(item.risco)}`}>
                              {item.risco}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="min-w-0 rounded-lg bg-[#EDF3FD] p-3 sm:p-4">
                  <h3 className="mb-2 text-lg font-bold text-[#306ED0]">Resumo</h3>
                  <p className="whitespace-pre-wrap text-sm text-slate-700">
                    {resumos?.departamento?.resumo?.trim()
                      ? renderResumoComNegrito(resumos.departamento.resumo)
                      : !questionarioFinalizado
                        ? textoResumoIAAposFinalizar
                        : loadingResumo
                          ? 'Gerando resumo da IA...'
                          : 'Resumo não disponível.'}
                  </p>
                  <p className="mt-4 text-sm text-slate-700">
                    Média geral: <strong>{valorNumero(dados.porDepartamento?.mediaGeral)}</strong>
                  </p>
                  <p className="text-sm text-slate-700">
                    Risco geral:{' '}
                    <span className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(dados.porDepartamento?.riscoGeral)}`}>
                      {dados.porDepartamento?.riscoGeral}
                    </span>
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-6">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <ChartNoAxesCombined size={16}/>
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Outros Insights</h2>
                  <p className="mt-1 text-xs text-slate-500">Distribuição por recortes relevantes</p>
                </div>
              </div>
              <div className="mt-5 grid min-w-0 grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {outrosInsights.length === 0 && (
                  <p className="text-sm text-slate-500">Sem dados adicionais.</p>
                )}
                {outrosInsights.map((insight, idx) => (
                  <div key={insight.perguntaId ?? `${insight.descricao}-${idx}`} className="min-w-0">
                    <p
                      className="truncate border-b border-slate-200 pb-2 text-base font-semibold text-slate-900"
                      title={insight.descricao}
                    >
                      {insight.descricao}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                      {(insight.opcoes ?? []).map((opcao, opcaoIdx) => (
                        <li
                          key={`${insight.perguntaId ?? idx}-${opcao.descricao ?? opcaoIdx}`}
                          className="min-w-0"
                        >
                          <div className="relative flex h-6 w-full min-w-0 items-center overflow-hidden rounded-[2px] ">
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
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-50 text-pink-400">
                  <Paperclip size={16}/>
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Sugestões</h2>
                  <p className="mt-1 text-xs text-slate-500">Sugestões dos colaboradores</p>
                </div>
              </div>
              <div className="mt-4 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
                {(dados.sugestoes ?? []).map((sugestao, idx) => {
                  const textoCompleto = textoDaSugestao(sugestao)
                  const { titulo, corpo } = partesTituloCorpoSugestao(textoCompleto)
                  const alvoPreview = titulo ? corpo : textoCompleto
                  const { preview: previewCorpo, expandir } = previewSugestao(alvoPreview)
                  return (
                    <article
                      key={`sugestao-${idx}`}
                      className="flex h-full min-h-[190px] flex-col px-1 py-2"
                    >
                      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
                        {titulo ? (
                          <p className="shrink-0 text-sm font-bold leading-snug text-slate-900">{titulo}</p>
                        ) : null}
                        <p className="min-h-0 flex-1 line-clamp-6 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-700">
                          {previewCorpo}
                        </p>
                      </div>
                      <div className="mt-2 border-t border-slate-200 pt-2">
                        <div className="min-h-[1.25rem] flex items-end">
                          {expandir ? (
                            <button
                              type="button"
                              className="cursor-pointer text-left text-sm font-normal text-[#2563eb] hover:underline"
                              onClick={() => setSugestaoModal({ open: true, texto: textoCompleto })}
                            >
                              Ver comentário completo
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  )
                })}
                {(dados.sugestoes ?? []).length === 0 && (
                  <p className="text-sm text-slate-500">Nenhuma sugestão disponível.</p>
                )}
              </div>
            </section>

            <footer className="px-2 py-8 text-slate-800 sm:px-6 sm:py-10">
              <h3 className="text-3xl font-bold leading-none sm:text-4xl">Sentia.</h3>
              <p className="mt-4 max-w-4xl text-base font-semibold leading-relaxed sm:text-lg">
                Sentia é a sua plataforma especializada em adequação das empresas à normativa do
                Governo do Brasil NR-1 de modo simples e prático colhendo insights valiosos dos
                seus colaboradores.
              </p>
              <p className="mt-4 break-words text-sm sm:text-base">
                CNPJ 62.883.126/0001-09 | Rua Pais Leme, 215 - Pinheiros São Paulo - SP.
                05424-150
              </p>
              <p className="mt-2 text-sm sm:text-base">
                © {new Date().getFullYear()} Sentia. Todos os direitos reservados.
              </p>
              <p className="mt-1 text-sm sm:text-base">
                Criado com <span className="text-pink-500">♥</span> pelo time da Sentia
              </p>
            </footer>
          </div>
        )}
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
                  <div className="text-sm leading-relaxed text-slate-700">
                    {sugestaoModalPartes.titulo ? (
                      <p className="mb-3 font-bold text-slate-900">{sugestaoModalPartes.titulo}</p>
                    ) : null}
                    <p className="whitespace-pre-wrap wrap-break-word">{sugestaoModalPartes.corpo}</p>
                  </div>
                </Modal.Body>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </div>
    </div>
  )
}
