import { create } from 'zustand'
import { nextClient } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import { extrairData } from '@/app/(private)/relatorio/[questionarioId]/insights/insightsRelatorioShared'
import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'
import type { InsightsRelatorioData } from '@/types/api/insights-relatorio'
import type { QuestionarioRelatorioDetalhe } from '@/types/models/questionario'

/** Resposta de `/estatisticas` (imutável após questionário finalizado). */
export type EstatisticasRelatorio = {
  questionarioId: string
  totalRespondentes: number
  porSecao?: unknown[]
  porDepartamento?: unknown
  inventarioRiscosPsicossociaisPorGhe?: unknown[]
  sugestoes?: unknown[] | string[]
}

type RecursoRelatorio = 'questionario' | 'estatisticas' | 'insights'

type RelatorioQuestionarioState = {
  questionarioPorId: Record<string, QuestionarioRelatorioDetalhe | null>
  estatisticasPorId: Record<string, EstatisticasRelatorio | null>
  insightsPorId: Record<string, InsightsRelatorioData | null>

  carregado: Record<string, Partial<Record<Exclude<RecursoRelatorio, 'questionario'>, boolean>>>
  loading: Record<string, Partial<Record<RecursoRelatorio, boolean>>>
  erro: Record<string, Partial<Record<RecursoRelatorio, string | null>>>
  
  /** Sempre busca na API (dados editáveis: empresa, representante, assinaturas). */
  fetchQuestionario: (questionarioId: string) => Promise<QuestionarioRelatorioDetalhe | null>
  /** Busca uma vez por questionário; reutiliza em Laudo / Insights / Comentários. */
  ensureEstatisticas: (questionarioId: string) => Promise<EstatisticasRelatorio | null>
  /** Busca uma vez por questionário; reutiliza em Insights. */
  ensureInsights: (questionarioId: string) => Promise<InsightsRelatorioData | null>
  /** Recarrega questionário; estatísticas/insights só se ainda não carregaram ou falharam. */
  recarregarPaginaRelatorio: (questionarioId: string) => Promise<void>
  recarregarPaginaInsights: (questionarioId: string) => Promise<void>
  limparQuestionario: (questionarioId: string) => void
}

const inflightQuestionario = new Map<string, Promise<QuestionarioRelatorioDetalhe | null>>()
const inflightEstatisticas = new Map<string, Promise<EstatisticasRelatorio | null>>()
const inflightInsights = new Map<string, Promise<InsightsRelatorioData | null>>()

function setLoading(
  set: (fn: (s: RelatorioQuestionarioState) => Partial<RelatorioQuestionarioState>) => void,
  id: string,
  recurso: RecursoRelatorio,
  value: boolean,
) {
  set((s) => ({
    loading: {
      ...s.loading,
      [id]: { ...s.loading[id], [recurso]: value },
    },
  }))
}

function setErro(
  set: (fn: (s: RelatorioQuestionarioState) => Partial<RelatorioQuestionarioState>) => void,
  id: string,
  recurso: RecursoRelatorio,
  message: string | null,
) {
  set((s) => ({
    erro: {
      ...s.erro,
      [id]: { ...s.erro[id], [recurso]: message },
    },
  }))
}

function marcarCarregado(
  set: (fn: (s: RelatorioQuestionarioState) => Partial<RelatorioQuestionarioState>) => void,
  id: string,
  recurso: Exclude<RecursoRelatorio, 'questionario'>,
) {
  set((s) => ({
    carregado: {
      ...s.carregado,
      [id]: { ...s.carregado[id], [recurso]: true },
    },
  }))
}

export const useRelatorioQuestionarioStore = create<RelatorioQuestionarioState>((set, get) => ({
  questionarioPorId: {},
  estatisticasPorId: {},
  insightsPorId: {},
  carregado: {},
  loading: {},
  erro: {},

  limparQuestionario: (questionarioId) => {
    inflightQuestionario.delete(questionarioId)
    set((s) => {
      const { [questionarioId]: _q, ...questionarioPorId } = s.questionarioPorId
      const nextLoading = { ...s.loading }
      const nextErro = { ...s.erro }
      delete nextLoading[questionarioId]
      delete nextErro[questionarioId]
      return {
        questionarioPorId,
        loading: nextLoading,
        erro: nextErro,
      }
    })
  },

  fetchQuestionario: async (questionarioId) => {
    if (!questionarioId) return null

    const existente = inflightQuestionario.get(questionarioId)
    if (existente) return existente

    setLoading(set, questionarioId, 'questionario', true)
    setErro(set, questionarioId, 'questionario', null)

    const promise = (async () => {
      try {
        const dataEmissaoRelatorio = encodeURIComponent(dataEmissaoRelatorioHoje())
        const raw = await nextClient<
          QuestionarioRelatorioDetalhe | { data: QuestionarioRelatorioDetalhe }
        >(
          `/api/questionario/${questionarioId}?dataEmissaoRelatorio=${dataEmissaoRelatorio}`,
        )
        const data = extrairData(raw)
        set((s) => ({
          questionarioPorId: { ...s.questionarioPorId, [questionarioId]: data },
        }))
        return data
      } catch (e) {
        const msg = extrairMensagemErro(e, 'Erro ao carregar questionário')
        setErro(set, questionarioId, 'questionario', msg)
        set((s) => ({
          questionarioPorId: { ...s.questionarioPorId, [questionarioId]: null },
        }))
        return null
      } finally {
        setLoading(set, questionarioId, 'questionario', false)
        inflightQuestionario.delete(questionarioId)
      }
    })()

    inflightQuestionario.set(questionarioId, promise)
    return promise
  },

  ensureEstatisticas: async (questionarioId) => {
    if (!questionarioId) return null

    if (get().carregado[questionarioId]?.estatisticas) {
      return get().estatisticasPorId[questionarioId] ?? null
    }

    const existente = inflightEstatisticas.get(questionarioId)
    if (existente) return existente

    setLoading(set, questionarioId, 'estatisticas', true)
    setErro(set, questionarioId, 'estatisticas', null)

    const promise = (async () => {
      try {
        const raw = await nextClient<EstatisticasRelatorio | { data: EstatisticasRelatorio }>(
          `/api/questionario/${questionarioId}/estatisticas`,
        )
        const data = extrairData(raw)
        set((s) => ({
          estatisticasPorId: { ...s.estatisticasPorId, [questionarioId]: data },
        }))
        marcarCarregado(set, questionarioId, 'estatisticas')
        return data
      } catch (e) {
        const msg = extrairMensagemErro(e, 'Erro ao carregar estatísticas')
        setErro(set, questionarioId, 'estatisticas', msg)
        set((s) => ({
          estatisticasPorId: { ...s.estatisticasPorId, [questionarioId]: null },
        }))
        return null
      } finally {
        setLoading(set, questionarioId, 'estatisticas', false)
        inflightEstatisticas.delete(questionarioId)
      }
    })()

    inflightEstatisticas.set(questionarioId, promise)
    return promise
  },

  ensureInsights: async (questionarioId) => {
    if (!questionarioId) return null

    if (get().carregado[questionarioId]?.insights) {
      return get().insightsPorId[questionarioId] ?? null
    }

    const existente = inflightInsights.get(questionarioId)
    if (existente) return existente

    setLoading(set, questionarioId, 'insights', true)
    setErro(set, questionarioId, 'insights', null)

    const promise = (async () => {
      try {
        const raw = await nextClient<InsightsRelatorioData | { data: InsightsRelatorioData }>(
          `/api/questionario/${questionarioId}/insights-relatorio`,
        )
        const data = extrairData(raw)
        set((s) => ({
          insightsPorId: { ...s.insightsPorId, [questionarioId]: data },
        }))
        marcarCarregado(set, questionarioId, 'insights')
        return data
      } catch (e) {
        const msg = extrairMensagemErro(e, 'Erro ao carregar insights do relatório')
        setErro(set, questionarioId, 'insights', msg)
        set((s) => ({
          insightsPorId: { ...s.insightsPorId, [questionarioId]: null },
        }))
        return null
      } finally {
        setLoading(set, questionarioId, 'insights', false)
        inflightInsights.delete(questionarioId)
      }
    })()

    inflightInsights.set(questionarioId, promise)
    return promise
  },

  recarregarPaginaRelatorio: async (questionarioId) => {
    const { fetchQuestionario, ensureEstatisticas, carregado, erro } = get()
    await fetchQuestionario(questionarioId)
    if (!carregado[questionarioId]?.estatisticas || erro[questionarioId]?.estatisticas) {
      await ensureEstatisticas(questionarioId)
    }
  },

  recarregarPaginaInsights: async (questionarioId) => {
    const { fetchQuestionario, ensureEstatisticas, ensureInsights, carregado, erro } = get()
    await fetchQuestionario(questionarioId)
    if (!carregado[questionarioId]?.estatisticas || erro[questionarioId]?.estatisticas) {
      await ensureEstatisticas(questionarioId)
    }
    if (!carregado[questionarioId]?.insights || erro[questionarioId]?.insights) {
      await ensureInsights(questionarioId)
    }
  },
}))

/** Seletores estáveis para uso nas páginas do relatório. */
export function selectQuestionario(id: string) {
  return (s: RelatorioQuestionarioState) => s.questionarioPorId[id] ?? null
}

export function selectEstatisticas(id: string) {
  return (s: RelatorioQuestionarioState) => s.estatisticasPorId[id] ?? null
}

export function selectInsights(id: string) {
  return (s: RelatorioQuestionarioState) => s.insightsPorId[id] ?? null
}

export function selectLoadingQuestionario(id: string) {
  return (s: RelatorioQuestionarioState) => s.loading[id]?.questionario === true
}

export function selectLoadingEstatisticas(id: string) {
  return (s: RelatorioQuestionarioState) =>
    s.loading[id]?.estatisticas === true && !s.carregado[id]?.estatisticas
}

export function selectLoadingInsights(id: string) {
  return (s: RelatorioQuestionarioState) =>
    s.loading[id]?.insights === true && !s.carregado[id]?.insights
}

export function selectErroQuestionario(id: string) {
  return (s: RelatorioQuestionarioState) => s.erro[id]?.questionario ?? null
}

export function selectErroEstatisticas(id: string) {
  return (s: RelatorioQuestionarioState) => s.erro[id]?.estatisticas ?? null
}

export function selectErroInsights(id: string) {
  return (s: RelatorioQuestionarioState) => s.erro[id]?.insights ?? null
}
