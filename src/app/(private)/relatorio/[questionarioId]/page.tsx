'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Download, Info, Loader2, Pencil, RefreshCw } from 'lucide-react'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { useRelatorioQuestionarioStore } from '@/stores/relatorioQuestionarioStore'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import { Modal, toast } from '@heroui/react'
import { extrairMensagemErro } from '@/app/service/error'
import { formatQuestionarioDataDiaMesAnoPtBR, formatQuestionarioDataListaPtBR } from '@/app/service/questionarioDataFormat'
import AppLoading from '@/app/components/ui/appLoading'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import type { ResumosRelatorioIa, ResumosRelatorioIaRaw } from '@/types/models/relatorio-resumos-ia'
import { maskCnpjBR } from '@/utils/cnpjMask'
import { maskCpfBR } from '@/utils/cpfMask'

type InsightLinha = {
  dimensao?: string
  nome?: string
  descricao?: string
  mediaScore?: number | string
  risco?: string
  representacao?: number | string
  probabilidade?: string
}

type DepartamentoLinha = {
  ghe?: string
  nome?: string
  totalRespostas?: number
  respondentes?: number
  mediaScore?: number | string
  risco?: string
}

type Sugestao = {
  valor?: string
}

type InventarioRiscoGheLinha = {
  riscoPsicossocial?: string
  ghesAfetados?: string
  probabilidade?: string
  severidade?: string
  riscoComposto?: string
}

type EstatisticasResponse = {
  questionarioId: string
  totalRespondentes: number
  porSecao?: InsightLinha[]
  porDepartamento?: {
    departamentos?: DepartamentoLinha[]
    mediaGeral?: number | string
    riscoGeral?: string
  }
  inventarioRiscosPsicossociaisPorGhe?: InventarioRiscoGheLinha[]
  sugestoes?: Sugestao[] | string[]
}

const NOTA_CABECALHO_TITULO = 'Nota sobre grupos com menos de 5 respondentes:'
const NOTA_CABECALHO =
  'Os dados do Grupo Homogêneo de Exposição (GHE) que contenham 5 ou menos pessoas são agregados em outros GHEs para fins de análise, conforme critério de confidencialidade estatística do COPSOQ.'

const NOTA_LEGAL_RELATORIO =
  'Este relatório constitui um insumo técnico para identificação de perigos e avaliação de fatores de risco psicossociais relacionados ao trabalho, a ser integrado no Programa de Gerenciamento de Riscos (PGR) da contratante, nos termos do subitem 1.5.7.3.1 da NR-01. A responsabilidade pelo PGR, plano de ação (1.5.5.2), complementação com avaliação ergonômica preliminar nos termos da NR-17 e  implementação das medidas de prevenção é da total responsabilidade da organização contratante.'

/** Mesmos textos da página de referência `relatorio/laudo/page.tsx` (MOCK). */
const LAUDO_TIPO_ROTULO = 'Laudo técnico'
const META_REFERENCIA_PGR = 'PGR-NR1 / Portaria MTE 1.419/2024'
const NOTA_TABELA_GHE =
  '*Apenas constam os departamentos que tiveram respostas aos questionários enviados 🙋‍♀️'
const NOTA_TABELA_DIMENSAO =
  '*Representação é a porcentagem de Colaboradores com respostas em zona de Risco (grave/crítico) para a Dimensão apontada.'

function MiniField({
  label,
  value,
  valueClassName = 'text-sm',
  hint,
}: {
  label: string
  value: string
  valueClassName?: string
  hint?: string
}) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1 text-[11px] font-medium tracking-wide" style={{ color: colors.grayText }}>
        {label}
        {hint && (
          <span className="group relative">
            <Info className="size-3 text-neutral-400" aria-hidden />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-800 px-2.5 py-1.5 text-xs font-normal text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              {hint}
            </span>
          </span>
        )}
      </p>
      <p
        className={`mt-0.5 whitespace-nowrap font-bold ${valueClassName}`}
        style={{ color: colors.black }}
        title={value}
      >
        {value}
      </p>
    </div>
  )
}

/** Área fixa para assinatura no PDF; botões ficam por cima e são omitidos na exportação. */
function EspacoAssinaturaComAcao({
  dadosIncompletos,
  onEditar,
}: {
  dadosIncompletos: boolean
  onEditar: () => void
}) {
  return (
    <div className="relative mt-5 min-h-[42px] w-full max-w-[330px]">
      <div className="h-[42px] w-full shrink-0" aria-hidden />
      {dadosIncompletos ? (
        <button
          type="button"
          data-pdf-exclude
          className="absolute left-0 top-0 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-md bg-rose-100 px-4 text-[11px] font-semibold uppercase tracking-wide text-rose-600 hover:cursor-pointer sm:text-xs"
          onClick={onEditar}
        >
          DADOS INCOMPLETOS, COMPLETAR AGORA 👋
        </button>
      ) : (
        <button
          type="button"
          data-pdf-exclude
          className="absolute left-0 top-0 inline-flex h-[42px] w-[150px] items-center justify-center gap-2 rounded-md bg-[#F5F5F5] px-3 text-xs font-semibold uppercase tracking-wide text-black hover:cursor-pointer hover:bg-slate-50"
          onClick={onEditar}
        >
          EDITAR DADOS
          <Pencil className="size-4 shrink-0" aria-hidden />
        </button>
      )}
    </div>
  )
}

function riscoStyle(risco?: string) {
  const key = (risco ?? '').toLowerCase()
  if (key.includes('baixo') || key.includes('baixa')) return 'bg-emerald-100 text-emerald-700'
  if (key.includes('moderado') || key.includes('moderada') || key.includes('média') || key.includes('media') || key.includes('medio') || key.includes('médio')) return 'bg-amber-100 text-amber-700'
  if (key.includes('grave')) return 'bg-orange-100 text-orange-700'
  if (key.includes('cr')) return 'bg-rose-100 text-rose-700'
  if (key.includes('alto') || key.includes('alta') || key.includes('elevado')) return 'bg-rose-100 text-rose-700'
  return 'bg-gray-100 text-gray-700'
}

function isRiscoCompostoCritico(riscoComposto?: string): boolean {
  const key = (riscoComposto ?? '').toLowerCase().trim()
  return (
    key.includes('crítico') ||
    key.includes('critico') ||
    key.includes('crítica') ||
    key.includes('critica')
  )
}

function nomeRiscoPrioridadeMaxima(riscoPsicossocial?: string): string {
  const bruto = riscoPsicossocial?.trim()
  if (!bruto) return '—'
  const nome = bruto.replace(/^risco(\s+de)?\s+/i, '').trim() || bruto
  return nome.toUpperCase()
}

function riscosCriticosDoInventario(itens: InventarioRiscoGheLinha[]): InventarioRiscoGheLinha[] {
  return itens.filter((item) => isRiscoCompostoCritico(item.riscoComposto))
}

function valorPercentual(valor: unknown): string {
  if (typeof valor === 'number') return `${Math.round(valor)}%`
  if (typeof valor === 'string') return valor
  return '—'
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

function normalizarResumos(payload: ResumosRelatorioIaRaw): ResumosRelatorioIa {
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

function formatarDataEmissaoRelatorio(valor?: string | Date | null): string {
  const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }
  if (typeof valor === 'string' && valor.trim()) {
    const formatada = formatQuestionarioDataDiaMesAnoPtBR(valor)
    if (formatada) return formatada
  }
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toLocaleDateString('pt-BR', opts)
  }
  return new Date().toLocaleDateString('pt-BR', opts)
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

function textoCnpjExibicao(cnpj?: string | null): string {
  if (!cnpj?.trim()) return '—'
  const m = maskCnpjBR(cnpj)
  return m || '—'
}

function textoCepUfExibicao(cep?: string | null, uf?: string | null): string {
  const c = cep?.trim() || ''
  const u = uf?.trim() || ''
  if (!c && !u) return '—'
  if (c && u) return `${c}, ${u}`
  return c || u
}

function duracaoTextoColeta(dataInicio?: string | Date | null, dataFim?: string | Date | null): string {
  if (!dataInicio || !dataFim) return '—'
  const a = new Date(dataInicio)
  const b = new Date(dataFim)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return '—'
  const dias = Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000))
  if (dias === 0) return 'Menos de 1 dia'
  if (dias === 1) return '1 dia'
  return `${dias} dias`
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

  const questionario = useRelatorioQuestionarioStore(
    (s) => s.questionarioPorId[questionarioId] ?? null,
  )
  const dados = useRelatorioQuestionarioStore(
    (s) => (s.estatisticasPorId[questionarioId] ?? null) as EstatisticasResponse | null,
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
  const erro = erroQuestionario ?? erroEstatisticas
  const loading = loadingQuestionario || loadingEstatisticas

  const [resumos, setResumos] = useState<ResumosRelatorioIa | null>(null)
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
    const store = useRelatorioQuestionarioStore.getState()
    await store.recarregarPaginaRelatorio(questionarioId)
    const errs = useRelatorioQuestionarioStore.getState().erro[questionarioId]
    if (errs?.questionario) toast.danger(errs.questionario)
    else if (errs?.estatisticas) toast.danger(errs.estatisticas)
  }

  const dadosIncompletos = useMemo(() => {
    if (!questionario) return false
    const emp = questionario.empresa
    const semCepUf = !emp?.cep?.trim() && !emp?.uf?.trim()
    const semCnae = !emp?.cnaePrincipal?.trim()
    const semGrauRisco = !emp?.grauRisco?.trim()
    const nomeResp =
      questionario.nomeResponsavelInterno?.trim() ||
      questionario.responsavel?.nome?.trim() ||
      ''
    const emailResp =
      questionario.emailResponsavelInterno?.trim() ||
      questionario.responsavel?.email?.trim() ||
      ''

    const semUf = !emp?.uf?.trim()

    const semColaboradoresConvidados = !questionario.colaboradoresConvidados

    const semRepresentanteLegal = !emp?.representanteLegal?.nome?.trim()
    const semRepresentanteLegalCpf = !emp?.representanteLegal?.cpf?.trim()
    const semRepresentanteLegalCargo = !emp?.representanteLegal?.cargo?.trim()

    return semCepUf || semCnae || semGrauRisco || !nomeResp || !emailResp || semUf || semRepresentanteLegal || semRepresentanteLegalCpf || semRepresentanteLegalCargo || semColaboradoresConvidados
  }, [questionario])

  const representanteLegalAssinatura = useMemo(() => {
    const rep = questionario?.empresa?.representanteLegal
    const nome = rep?.nome?.trim() ?? ''
    if (!nome) return null

    const cargo = rep?.cargo?.trim() ?? ''
    const cpfFormatado = rep?.cpf?.trim() ? maskCpfBR(String(rep.cpf)) : ''
    const detalhePartes: string[] = []
    if (cargo) detalhePartes.push(cargo)
    if (cpfFormatado) detalhePartes.push(`CPF ${cpfFormatado}`)

    return { nome, detalhe: detalhePartes.join(' | ') }
  }, [questionario])

  const profissionalHabilitadoAssinatura = useMemo(() => {
    const prof = questionario?.empresa?.profissionalHabilitado
    const nome = prof?.nome?.trim() ?? ''
    if (!nome) return null

    const especialidade = prof?.especialidade?.trim() ?? ''
    const tipo = prof?.tipoDocumento != null ? String(prof.tipoDocumento).trim().toUpperCase() : ''
    const uf = prof?.ufDocumento != null ? String(prof.ufDocumento).trim().toUpperCase().slice(0, 2) : ''
    const numero = prof?.numeroDocumento != null ? String(prof.numeroDocumento).trim() : ''
    const rqe = prof?.rqe != null ? String(prof.rqe).trim() : ''

    let registro = ''
    if (tipo && uf) registro = `${tipo}/${uf}`
    else if (tipo) registro = tipo
    else if (uf) registro = uf
    if (numero) registro = registro ? `${registro} ${numero}` : numero
    if (tipo === 'CRM' && rqe) {
      registro = registro ? `${registro} · RQE ${rqe}` : `RQE ${rqe}`
    }

    const detalhePartes: string[] = []
    if (especialidade) detalhePartes.push(especialidade)
    if (registro) detalhePartes.push(registro)

    return { nome, detalhe: detalhePartes.join(' | ') }
  }, [questionario])

  const assinaturaProfissionalIncompleta = useMemo(() => {
    const prof = questionario?.empresa?.profissionalHabilitado
    if (!prof?.nome?.trim()) return true
    if (!prof.especialidade?.trim()) return true
    if (!prof.tipoDocumento?.trim()) return true
    if (!prof.ufDocumento?.trim()) return true
    if (!prof.numeroDocumento?.trim()) return true
    if (prof.tipoDocumento.trim().toUpperCase() === 'CRM' && !prof.rqe?.trim()) return true
    return false
  }, [questionario])

  const assinaturaRepresentanteIncompleta = useMemo(() => {
    const rep = questionario?.empresa?.representanteLegal
    return !rep?.nome?.trim() || !rep?.cargo?.trim() || !rep?.cpf?.trim()
  }, [questionario])

  function irCompletarAssinaturas() {
    if (questionarioId) {
      void router.push(`/relatorio/${encodeURIComponent(questionarioId)}/completar-assinaturas`)
    }
  }

  async function carregarResumosIA() {
    if (!questionarioId) return
    setLoadingResumo(true)
    try {
      const data = await nextClient<ResumosRelatorioIaRaw | { data: ResumosRelatorioIaRaw }>(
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

  const questionarioFinalizado = useMemo(
    () => parseQuestionarioSituacao(questionario?.status) === QuestionarioSituacao.Finalizado,
    [questionario?.status],
  )

  const precisaCarregarResumoIa = useMemo(() => {
    if (!questionario) return false
    if (parseQuestionarioSituacao(questionario.status) !== QuestionarioSituacao.Finalizado) return false
    const faltaColab = !questionario.resumoColaborador?.trim()
    const faltaDept = !questionario.resumoDepartamento?.trim()
    const faltaAcoes = normalizarAcoes(questionario.acoesRecomendadas ?? undefined).length === 0
    return faltaColab || faltaDept || faltaAcoes
  }, [questionario])

  useEffect(() => {
    if (!dados?.questionarioId) return
    const situacao = parseQuestionarioSituacao(questionario?.status)
    if (situacao !== QuestionarioSituacao.Finalizado) {
      setResumos(null)
      setLoadingResumo(false)
      return
    }
    if (!precisaCarregarResumoIa) {
      setResumos(null)
      setLoadingResumo(false)
      return
    }
    void carregarResumosIA()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dados?.questionarioId, questionario?.status, precisaCarregarResumoIa])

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

  const enviosPainel = useMemo(() => {
    const convidadosRaw = questionario?.colaboradoresConvidados

    const convidados = typeof convidadosRaw === 'number' && !Number.isNaN(convidadosRaw) ? convidadosRaw : 0

    const respondentes = dados?.totalRespondentes ?? 0

    const naoRespondentes = convidados > 0 ? Math.max(0, convidados - respondentes) : 0

    const taxaResposta = convidados > 0 ? `${Math.round((respondentes / convidados) * 100)}%` : '—'

    return { convidados, respondentes, naoRespondentes, taxaResposta }
  }, [
    questionario?.totalEnvios,
    questionario?.maximoEnvios,
    questionario?.empresa?.totalColaboradores,
    dados?.totalRespondentes,
  ])

  const resumoColaboradorExibicao = useMemo(() => {
    const api = questionario?.resumoColaborador?.trim()
    if (api) return api
    return resumos?.colaborador?.resumo?.trim() ?? ''
  }, [questionario?.resumoColaborador, resumos?.colaborador?.resumo])

  const acoesRecomendadasExibicao = useMemo(() => {
    const daApi = normalizarAcoes(questionario?.acoesRecomendadas ?? undefined)
    if (daApi.length > 0) return daApi
    return resumos?.colaborador?.acoesRecomendadas ?? []
  }, [questionario?.acoesRecomendadas, resumos?.colaborador?.acoesRecomendadas])

  const resumoDepartamentoExibicao = useMemo(() => {
    const api = questionario?.resumoDepartamento?.trim()
    if (api) return api
    return resumos?.departamento?.resumo?.trim() ?? ''
  }, [questionario?.resumoDepartamento, resumos?.departamento?.resumo])

  const inventarioRiscosPorGhe = useMemo(
    () => dados?.inventarioRiscosPsicossociaisPorGhe ?? [],
    [dados?.inventarioRiscosPsicossociaisPorGhe],
  )

  const riscosCriticosInventario = useMemo(
    () => riscosCriticosDoInventario(inventarioRiscosPorGhe),
    [inventarioRiscosPorGhe],
  )

  const totaisLinhaDepartamentos = useMemo(() => {
    const deps = dados?.porDepartamento?.departamentos ?? []
    const somaRespondentes = deps.reduce((acc, item) => {
      const n = item.totalRespostas ?? item.respondentes ?? 0
      return acc + (typeof n === 'number' ? n : Number(n) || 0)
    }, 0)
    return { somaRespondentes }
  }, [dados?.porDepartamento?.departamentos])

  const nomeResponsavelExibicao = useMemo(
    () =>
      questionario?.nomeResponsavelInterno?.trim() ||
      questionario?.responsavel?.nome?.trim() ||
      '',
    [questionario?.nomeResponsavelInterno, questionario?.responsavel?.nome],
  )

  const emailResponsavelExibicao = useMemo(
    () =>
      questionario?.emailResponsavelInterno?.trim() ||
      questionario?.responsavel?.email?.trim() ||
      '',
    [questionario?.emailResponsavelInterno, questionario?.responsavel?.email],
  )

  const textoResumoIAAposFinalizar =
    'O resumo e as ações recomendadas geradas pela IA serão disponibilizados quando o questionário for finalizado.'

  if (bloquearRelatorioNaoFinalizado) {
    return <div className="min-h-dvh w-full bg-white" aria-hidden />
  }

  return (
    <div className="w-full min-w-0 p-4 sm:p-6" style={{ backgroundColor: colors.white }}>
      <div className="mx-auto w-full min-w-0 max-w-[1240px]">
        <div ref={relatorioPdfRef} className="min-w-0 space-y-4 pb-6">
          {loading ? (
            <AppLoading
              text="Carregando relatório..."
              className="flex w-full items-center justify-center gap-2 py-16"
              iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
            />
          ) : null}

          {!loading && erro ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{erro}</div>
          ) : null}

          {!loading && !erro && !dados ? (
            <button
              type="button"
              onClick={carregarTudo}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-black"
            >
              <RefreshCw size={14} />
              Tentar novamente
            </button>
          ) : null}

          {!loading && dados && (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium" style={{ color: colors.grayText }}>
                    Empresa
                  </p>
                  <div className="mt-1 flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                      style={{ backgroundColor: colors.blue }}
                      aria-hidden
                    >
                      {(questionario?.empresa?.nomeFantasia?.trim() ||
                        questionario?.empresa?.razaoSocial?.trim() ||
                        '?')
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                    <p className="truncate text-2xl font-bold leading-none sm:text-[28px]" style={{ color: colors.black }}>
                      {questionario?.empresa?.nomeFantasia?.trim() ||
                        questionario?.empresa?.razaoSocial?.trim() ||
                        '—'}
                    </p>
                  </div>
                </div>
                {dadosIncompletos ? (
                  <button
                    type="button"
                    data-pdf-exclude
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-rose-100 text-rose-600 px-4 py-2 text-xs font-semibold uppercase tracking-wide hover:cursor-pointer"
                    onClick={() => {
                      if (questionarioId) {
                        void router.push(
                          `/relatorio/${encodeURIComponent(questionarioId)}/completar-dados`,
                        )
                      }
                    }}
                  >
                    DADOS INCOMPLETOS, COMPLETAR AGORA 👋
                  </button>
                ) : (
                  <button
                    type="button"
                    data-pdf-exclude
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#F5F5F5] px-3 py-2 text-xs font-semibold uppercase tracking-wide text-black hover:cursor-pointer hover:bg-slate-50"
                    onClick={() => {
                      if (questionarioId) {
                        void router.push(
                          `/relatorio/${encodeURIComponent(questionarioId)}/completar-dados`,
                        )
                      }
                    }}
                  >
                    EDITAR DADOS
                    <Pencil className="size-4 shrink-0" aria-hidden />
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="space-y-2 px-4 pt-4 sm:px-5">
                  <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
                    {LAUDO_TIPO_ROTULO}
                  </p>
                  <div className="flex flex-row items-start justify-between gap-4">
                    <h2 className="min-w-0 flex-1 text-2xl font-bold leading-tight text-slate-900 sm:text-[26px] xl:text-[28px]">
                      {questionario?.titulo ?? 'Relatório'}
                    </h2>
                    <div
                      className="flex shrink-0 flex-nowrap items-center divide-x divide-slate-200 text-[11px] font-medium mt-3"
                      style={{ color: colors.grayText }}
                    >
                      <span className="whitespace-nowrap pr-3">{`LT-NR1-${new Date().getFullYear()}`}</span>
                      <span className="whitespace-nowrap px-3">
                        Emissão:{' '}
                        {formatarDataEmissaoRelatorio(questionario?.dataEmissaoRelatorio)}
                      </span>
                      <span className="whitespace-nowrap pl-3">{META_REFERENCIA_PGR}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-1 flex w-full min-w-0 flex-wrap items-start justify-between gap-y-4 px-4 py-4 sm:px-5 *:shrink-0 [&>*:not(:last-child)]:pr-5 [&>*+*]:border-l [&>*+*]:border-slate-200 [&>*+*]:pl-5">
                  <MiniField label="CNPJ" value={textoCnpjExibicao(questionario?.empresa?.cnpj)} />
                  <MiniField label="Razão Social" value={questionario?.empresa?.razaoSocial?.trim() || '—'} />
                  <MiniField label="Nome fantasia" value={questionario?.empresa?.nomeFantasia?.trim() || '—'} />
                  <MiniField
                    label="CEP"
                    value={textoCepUfExibicao(questionario?.empresa?.cep, questionario?.empresa?.uf)}
                  />
                  <MiniField
                    label="CNAE principal"
                    value={questionario?.empresa?.cnaePrincipal?.trim() || '—'}
                  />
                  <MiniField label="Grau de Risco" value={questionario?.empresa?.grauRisco?.trim() || '—'} />
                  <MiniField
                    label="# Total Colaboradores"
                    value={
                      questionario?.empresa?.totalColaboradores != null
                        ? String(questionario?.empresa?.totalColaboradores)
                        : '—'
                    }
                  />
                  <MiniField
                    label="Representante Legal"
                    value={questionario?.empresa?.representanteLegal?.nome?.trim() || '—'}
                  />
                </div>
              </div>

              <div className="rounded-xl px-4 py-4 sm:px-5 sm:py-4" style={{ backgroundColor: '#EDF3FD' }}>
                <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,auto)_minmax(0,1.2fr)_auto] lg:items-center lg:gap-x-0 *:pr-4 sm:*:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-4 sm:[&>*+*]:pl-5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
                      Responsável interno
                    </p>
                    <div className="mt-1 flex min-w-0 items-center gap-2">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${nomeResponsavelExibicao
                          ? ''
                          : 'opacity-70 ring-1 ring-slate-200/80 bg-slate-100 text-slate-400'
                          }`}
                        style={
                          nomeResponsavelExibicao
                            ? { backgroundColor: colors.pinkLight, color: colors.pinkText }
                            : undefined
                        }
                        aria-hidden
                      >
                        {iniciaisNome(nomeResponsavelExibicao) || '—'}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm leading-tight ${nomeResponsavelExibicao
                            ? 'font-bold text-slate-900'
                            : 'font-medium text-slate-400'
                            }`}
                          style={nomeResponsavelExibicao ? { color: colors.black } : undefined}
                        >
                          {nomeResponsavelExibicao || 'Responsável interno'}
                        </p>
                        <p
                          className={`truncate text-[11px] ${emailResponsavelExibicao ? '' : 'text-slate-400'
                            }`}
                          style={emailResponsavelExibicao ? { color: colors.grayText } : undefined}
                        >
                          {emailResponsavelExibicao || 'E-mail do responsável interno'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <MiniField label="Abertura coleta" value={formatarDataCabecalho(questionario?.dataInicio)} />
                  <MiniField label="Encerramento coleta" value={formatarDataCabecalho(questionario?.dataFim)} />
                  <MiniField
                    label="Duração"
                    value={duracaoTextoColeta(questionario?.dataInicio, questionario?.dataFim)}
                  />
                  <MiniField label="Anonimização dos dados" value="Respostas individuais inacessíveis" />
                  <button
                    type="button"
                    data-pdf-exclude
                    onClick={baixarPdf}
                    disabled={gerandoPdf}
                    className="inline-flex shrink-0 items-center gap-1.5 self-center justify-self-end text-sm font-semibold hover:underline disabled:pointer-events-none disabled:opacity-40"
                    style={{ color: colors.blue }}
                  >
                    Baixar PDF
                    {gerandoPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                  </button>
                </div>

                <div className="my-4 border-t border-black" />

                <div className="grid grid-cols-2 gap-y-4 lg:grid-cols-[repeat(4,auto)_minmax(0,1fr)] lg:items-start lg:gap-x-0 *:pr-4 sm:*:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-4 sm:[&>*+*]:pl-5">
                  <MiniField
                    label="Colaboradores convidados"
                    value={String(enviosPainel.convidados)}
                    valueClassName="text-2xl sm:text-[22px] leading-none"
                    hint="Quantidade de pessoas esperadas para responder o questionário"
                  />
                  <MiniField
                    label="Respondentes"
                    value={String(enviosPainel.respondentes)}
                    valueClassName="text-2xl sm:text-[22px] leading-none"
                  />
                  <MiniField
                    label="Não respondentes"
                    value={String(enviosPainel.naoRespondentes)}
                    valueClassName="text-2xl sm:text-[22px] leading-none"
                  />
                  <MiniField
                    label="Taxa de resposta"
                    value={enviosPainel.taxaResposta}
                    valueClassName="text-2xl sm:text-[22px] leading-none"
                  />
                  <p className="col-span-2 text-xs leading-relaxed text-slate-700 lg:col-span-1">
                    <span className="font-bold text-slate-900">{NOTA_CABECALHO_TITULO}</span> {NOTA_CABECALHO}
                  </p>
                </div>
              </div>



              <section className="pt-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                    Grupos homogêneos de exposição (GHEs) avaliados
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">Resultados obtidos na segmentação por departamento</p>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full max-sm:min-w-[520px] text-sm">
                      <thead>
                        <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
                          <th className="px-3 py-2 text-left font-medium">Departamento</th>
                          <th className="px-3 py-2 text-left font-medium">Respondentes</th>
                          <th className="px-3 py-2 text-left font-medium">Score</th>
                          <th className="w-20 px-3 py-2 text-left font-medium">Risco</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(dados.porDepartamento?.departamentos ?? []).map((item, idx) => (
                          <tr
                            key={`${item.nome ?? 'depto'}-${idx}`}
                            className="border-b border-[#CCCCCC] last:border-none"
                          >
                            <td
                              className="min-w-0 max-w-[260px] wrap-break-word px-3 py-3 text-sm font-medium text-slate-900 sm:text-[15px]"
                              title={(item.nome)?.trim() || undefined}
                            >
                              <span className="inline-flex items-center gap-2">
                                {item.ghe?.trim() ? (
                                  <span
                                    className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                                    style={{ backgroundColor: '#EDF3FD', color: '#000000' }}
                                  >
                                    {item.ghe.trim()}
                                  </span>
                                ) : null}
                                {item.nome?.trim() || '—'}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-sm text-black sm:text-[15px]">
                              {item.totalRespostas ?? item.respondentes ?? 0}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                              {valorNumero(item.mediaScore)}
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(item.risco)}`}
                              >
                                {item.risco}
                              </span>
                            </td>
                          </tr>
                        ))}
                        <tr className="border-t border-[#CCCCCC] bg-slate-50">
                          <td className="px-3 py-3 text-sm font-bold text-slate-900 sm:text-[15px]">TOTAL</td>
                          <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                            {totaisLinhaDepartamentos.somaRespondentes}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                            {valorNumero(dados.porDepartamento?.mediaGeral)}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(dados.porDepartamento?.riscoGeral)}`}
                            >
                              {dados.porDepartamento?.riscoGeral}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-[11px] text-slate-500">{NOTA_TABELA_GHE}</p>

                  <div className="mt-4 rounded-lg bg-[#EDF3FD] p-4 sm:p-5">
                    <p className="text-[19px] font-bold text-[#306ED0]">RESUMO:</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                      {resumoDepartamentoExibicao
                        ? renderResumoComNegrito(resumoDepartamentoExibicao)
                        : !questionarioFinalizado
                          ? textoResumoIAAposFinalizar
                          : precisaCarregarResumoIa && loadingResumo
                            ? 'Gerando resumo da IA...'
                            : 'Resumo não disponível.'}
                    </p>
                  </div>
                </div>
              </section>

              <section className="pt-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Resultados por dimensão</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Resultados por dimensão na segmentação dos Colaboradores
                  </p>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full max-sm:min-w-[640px] text-sm">
                      <thead>
                        <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
                          <th className="px-3 py-2 text-left font-medium">Dimensão</th>
                          <th className="px-3 py-2 text-left font-medium">Representação</th>
                          <th className="px-3 py-2 text-left font-medium">Score</th>
                          <th className="px-3 py-2 text-left font-medium">Risco</th>
                          <th className="w-20 px-3 py-2 text-left font-medium">Probabilidade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(dados.porSecao ?? []).map((item, idx) => (
                          <tr key={`${item.descricao ?? 'item'}-${idx}`} className="border-b border-[#CCCCCC] last:border-none">
                            <td className="min-w-0 px-3 py-3">
                              <p
                                className="wrap-break-word text-sm font-bold leading-tight text-slate-900 sm:text-[15px]"
                                title={(item.dimensao ?? item.nome)?.trim() ? (item.dimensao ?? item.nome) : undefined}
                              >
                                {item.dimensao?.trim() || item.nome}
                              </p>
                              <p
                                className="wrap-break-word text-[12px] text-slate-500"
                                title={item.descricao?.trim() ? item.descricao : undefined}
                              >
                                {item.descricao ?? ''}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-sm text-black sm:text-[15px]">
                              {item.representacao != null && item.representacao !== ''
                                ? valorPercentual(item.representacao)
                                : '—'}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                              {valorNumero(item.mediaScore)}
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(item.risco)}`}
                              >
                                {item.risco}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              {item.probabilidade?.trim() ? (
                                <span
                                  className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(item.probabilidade)}`}
                                >
                                  {item.probabilidade}
                                </span>
                              ) : (
                                <span className="text-sm text-slate-500">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-[11px] text-slate-500">{NOTA_TABELA_DIMENSAO}</p>

                  <div className="mt-4 grid gap-6 rounded-lg bg-[#EDF3FD] p-4 sm:p-5 lg:grid-cols-2">
                    <div className="min-w-0">
                      <p className="text-[19px] font-bold text-[#306ED0]">RESUMO:</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                        {resumoColaboradorExibicao
                          ? renderResumoComNegrito(resumoColaboradorExibicao)
                          : !questionarioFinalizado
                            ? textoResumoIAAposFinalizar
                            : precisaCarregarResumoIa && loadingResumo
                              ? 'Gerando resumo da IA...'
                              : 'Resumo não disponível.'}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[19px] font-bold text-[#306ED0]">AÇÕES RECOMENDADAS:</p>
                      {acoesRecomendadasExibicao.length > 0 ? (
                        <div className="mt-2 space-y-2 text-sm text-slate-700">
                          {acoesRecomendadasExibicao.map((acao, idx) => (
                            <div key={`${acao}-${idx}`}>{acao}</div>
                          ))}
                        </div>
                      ) : !questionarioFinalizado ? (
                        <p className="mt-2 text-sm text-slate-700">{textoResumoIAAposFinalizar}</p>
                      ) : precisaCarregarResumoIa && loadingResumo ? (
                        <p className="mt-2 text-sm text-slate-700">Gerando ações recomendadas…</p>
                      ) : (
                        <p className="mt-2 text-sm text-slate-500">Nenhuma ação recomendada disponível.</p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <section className="pt-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                    Inventário de Riscos psicossociais por GHE
                  </h2>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full max-sm:min-w-[720px] text-sm">
                      <thead>
                        <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
                          <th className="px-3 py-2 text-left font-medium">Dimensão</th>
                          <th className="px-3 py-2 text-left font-medium">GHE(S) afetados(s)</th>
                          <th className="px-3 py-2 text-left font-medium">Probabilidade</th>
                          <th className="px-3 py-2 text-left font-medium">Severidade</th>
                          <th className="w-35 px-3 py-2 text-left font-medium">Risco Composto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventarioRiscosPorGhe.length > 0 ? (
                          inventarioRiscosPorGhe.map((row, idx) => (
                            <tr
                              key={`${row.riscoPsicossocial ?? 'risco'}-${idx}`}
                              className="border-b border-[#CCCCCC] last:border-none"
                            >
                              <td className="min-w-0 px-3 py-3 text-sm font-bold text-slate-900 sm:text-[15px]">
                                {row.riscoPsicossocial?.trim() || '—'}
                              </td>
                              <td className="min-w-0 px-3 py-3 text-sm text-slate-800 sm:text-[15px]">
                                {row.ghesAfetados?.trim() || '—'}
                              </td>
                              <td className="px-3 py-3">
                                {row.probabilidade?.trim() ? (
                                  <span
                                    className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.probabilidade)}`}
                                  >
                                    {row.probabilidade}
                                  </span>
                                ) : (
                                  <span className="text-sm text-slate-500">—</span>
                                )}
                              </td>
                              <td className="px-3 py-3">
                                {row.severidade?.trim() ? (
                                  <span
                                    className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.severidade)}`}
                                  >
                                    {row.severidade}
                                  </span>
                                ) : (
                                  <span className="text-sm text-slate-500">—</span>
                                )}
                              </td>
                              <td className="px-3 py-3">
                                {row.riscoComposto?.trim() ? (
                                  <span
                                    className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(row.riscoComposto)}`}
                                  >
                                    {row.riscoComposto}
                                  </span>
                                ) : (
                                  <span className="text-sm text-slate-500">—</span>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-3 py-6 text-center text-sm text-slate-500">
                              Nenhum item no inventário de riscos.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {riscosCriticosInventario.length > 0 ? (
                    <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50/60 p-4 sm:p-5">
                      <p className="text-lg font-bold text-rose-700">PRIORIDADE MÁXIMA:</p>
                      <p className="mt-2 text-sm text-rose-800">
                        Atenção,{' '}
                        {riscosCriticosInventario.length === 1 ? 'o risco de ' : 'os riscos de '}
                        {riscosCriticosInventario.map((item, idx) => {
                          const nome = nomeRiscoPrioridadeMaxima(item.riscoPsicossocial)
                          const ultimo = idx === riscosCriticosInventario.length - 1
                          const penultimo = idx === riscosCriticosInventario.length - 2
                          let separador = ''
                          if (idx > 0) {
                            separador =
                              riscosCriticosInventario.length === 2 && penultimo
                                ? ' e '
                                : ultimo
                                  ? ' e '
                                  : ', '
                          }
                          return (
                            <b key={`${item.riscoPsicossocial ?? 'risco'}-${idx}`}>
                              {separador}
                              <b>{nome}</b>
                            </b>
                          )
                        })}{' '}
                        {riscosCriticosInventario.length === 1 ? 'atingiu' : 'atingiram'} o nível crítico{' '}
                        (Alta probabilidade X Alta severidade), ações corretivas imediatas para eliminar ou reduzir{' '}
                        {riscosCriticosInventario.length === 1 ? 'o risco' : 'os riscos'} devem ser implementadas
                        como; A) <b>incluir o Risco Crítico no Plano de Ação do PGR </b>definindo cronograma, formas
                        de acompanhamento e responsáveis pela execução, e B){' '}
                        <b>informar imediatamente os colaboradores</b> sobre o risco, as medidas de prevenção adotadas
                        e os procedimentos de emergência.
                      </p>
                    </div>
                  ) : null}
                </div>
              </section>

              <section className="pt-4">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="grid items-stretch lg:grid-cols-[minmax(0,330px)_2px_minmax(0,1fr)]">
                    <div className="min-w-0 border-b flex flex-col justify-center border-[#CCCCCC] p-4 lg:border-b-0">
                      <h3 className="text-base font-semibold text-slate-900">Metodologias da avaliação</h3>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[13px] uppercase text-slate-500">Instrumento</p>
                          <p className="text-[16px] font-semibold text-slate-900">COPSOQ-BR</p>
                        </div>
                        <div>
                          <p className="text-[13px] uppercase text-slate-500">Número de itens</p>
                          <p className="text-[16px] font-semibold text-slate-900">28</p>
                        </div>
                      </div>
                    </div>
                    <div className="hidden h-[115px] my-auto bg-[#CCCCCC] lg:block" aria-hidden />
                    <div className="min-w-0 p-4">
                      <h3 className="text-base font-semibold text-slate-900">Nota</h3>
                      <p className="mt-2 text-sm leading-[1.1] text-slate-700 ">{NOTA_LEGAL_RELATORIO}</p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="pt-6">
                <div className="rounded-xl  p-5 sm:p-6">
                  <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">Assinaturas</h3>

                  <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="grid max-w-[760px] flex-1 gap-6 lg:grid-cols-2 lg:gap-9">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px]" style={{ color: colors.black }}>
                          Assinatura do profissional habilitado
                        </p>
                        <EspacoAssinaturaComAcao
                          dadosIncompletos={assinaturaProfissionalIncompleta}
                          onEditar={irCompletarAssinaturas}
                        />

                        <div className="mt-7 border-t border-black/80" />

                        {profissionalHabilitadoAssinatura ? (
                          <>
                            <p className="mt-3 text-[18px] font-medium leading-none text-slate-900">
                              {profissionalHabilitadoAssinatura.nome}
                            </p>
                            {profissionalHabilitadoAssinatura.detalhe ? (
                              <p className="mt-1.5 text-[13px] text-slate-700">
                                {profissionalHabilitadoAssinatura.detalhe}
                              </p>
                            ) : null}
                          </>
                        ) : (
                          <>
                            <p className="mt-3 text-[18px] font-medium leading-none text-black/20">Nome completo</p>
                            <p className="mt-1.5 text-[13px] text-black/20">Especialidade | Documento</p>
                          </>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px]" style={{ color: colors.black }}>
                          Ciência do representante legal da empresa
                        </p>
                        <EspacoAssinaturaComAcao
                          dadosIncompletos={assinaturaRepresentanteIncompleta}
                          onEditar={irCompletarAssinaturas}
                        />

                        <div className="mt-7 border-t border-black/80" />

                        {representanteLegalAssinatura ? (
                          <>
                            <p className="mt-3 text-[18px] font-medium leading-none text-slate-900">
                              {representanteLegalAssinatura.nome}
                            </p>
                            {representanteLegalAssinatura.detalhe ? (
                              <p className="mt-1.5 text-[13px] text-slate-700">
                                {representanteLegalAssinatura.detalhe}
                              </p>
                            ) : null}
                          </>
                        ) : (
                          <>
                            <p className="mt-3 text-[18px] font-medium leading-none text-black/20">Nome completo</p>
                            <p className="mt-1.5 text-[13px] text-black/20">Cargo | CPF 000.000.000-00</p>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex justify-end lg:mt-0 lg:shrink-0">
                      <button
                        type="button"
                        data-pdf-exclude
                        disabled={gerandoPdf}
                        onClick={baixarPdf}
                        className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:pointer-events-none disabled:opacity-40"
                        style={{ backgroundColor: colors.blue }}
                      >
                        {gerandoPdf ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                        BAIXAR PDF
                      </button>
                    </div>
                  </div>
                </div>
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
            </>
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
