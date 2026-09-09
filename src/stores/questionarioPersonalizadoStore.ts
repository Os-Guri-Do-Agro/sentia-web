import { create } from 'zustand'
import { nextClient } from '@/app/service/nextClient'
import type {
  CreateQuestionarioPersonalizadoBody,
  QuestionarioPersonalizadoPaginadoData,
  QuestionarioPersonalizadoPerguntaBody,
} from '@/types/api/questionario-personalizado'
import type { Pergunta } from '@/types/models/pergunta'
import type { Questionario } from '@/types/models/questionario'
import { extrairData } from '@/utils/extrairData'
import {
  alternativasPadraoDoTipo,
  isTipoPerguntaPersonalizado,
  type TipoPerguntaPersonalizadoId,
} from './questionarioPersonalizadoTipos'

/**
 * Tipos de pergunta do questionário personalizado.
 * Persistidos em `PerguntaPersonalizada.tipo` e, na API, em `Pergunta.tipo`.
 * Ao responder, roteiam para `tipoPerguntasPersonalizado/*` (via PerguntaFieldPersonalizado).
 */
export {
  TIPOS_PERGUNTA_PERSONALIZADO,
  TIPOS_RESPOSTA_PERSONALIZADO,
  alternativasPadraoDoTipo,
  isTipoPerguntaPersonalizado,
  type TipoPerguntaPersonalizadoId,
  type TipoRespostaPersonalizadoId,
} from './questionarioPersonalizadoTipos'

export type PerguntaPersonalizada = {
  id: string
  questao: string
  descricao: string
  /** Mesmo contrato de `Pergunta.tipo` na API. */
  tipo: TipoPerguntaPersonalizadoId
  obrigatoria: boolean
  /** Opções: radio/checkbox (usuário); escala-numerica/escala-reacao (fixas). */
  alternativas: string[]
}

export type ModeloPersonalizado = {
  id: string
  titulo: string
  perguntas: PerguntaPersonalizada[]
  createdBy: string | null
  createdAt: string
  dataInicio: string | null
  dataFim: string | null
  /** Modelos da listagem não são questionários publicados. */
  publicado: boolean
}

type RascunhoEditor = {
  id: string | null
  titulo: string
  perguntas: PerguntaPersonalizada[]
}

type ApiEnvelope<T> = {
  success?: boolean
  data?: T
}

type QuestionarioPersonalizadoState = {
  modelos: ModeloPersonalizado[]
  rascunho: RascunhoEditor
  hydrated: boolean
  loadingModelos: boolean
  hydrate: () => void
  carregarModelos: () => Promise<void>
  iniciarNovo: (tituloInicial?: string) => void
  carregarModeloParaEdicao: (modeloId: string) => Promise<boolean>
  setTituloRascunho: (titulo: string) => void
  upsertPergunta: (pergunta: Omit<PerguntaPersonalizada, 'id'> & { id?: string }) => void
  removerPergunta: (perguntaId: string) => void
  salvarModelo: () => Promise<ModeloPersonalizado | null>
  descartarRascunho: () => void
  limparSessao: () => void
  apagarModelo: (modeloId: string) => Promise<void>
  publicarModelo: (
    modeloId: string,
    payload: { titulo: string; dataInicio: string; dataFim: string },
  ) => Promise<void>
}

const STORAGE_RASCUNHO_KEY = 'questionario-personalizado-rascunho'
/** Chave legada — limpa no hydrate para não misturar mock antigo. */
const STORAGE_MODELOS_LEGACY_KEY = 'questionario-personalizado-modelos'

function novoId(): string {
  return `pers-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function rascunhoVazio(titulo = ''): RascunhoEditor {
  return { id: null, titulo, perguntas: [] }
}

function lerJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function salvarJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // quota / private mode
  }
}

function removerJson(key: string) {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.removeItem(key)
  } catch {
    // private mode
  }
}

/** Aceita rascunhos antigos com `tipoResposta`. */
function normalizarPergunta(raw: Record<string, unknown>): PerguntaPersonalizada | null {
  const tipoBruto = (raw.tipo ?? raw.tipoResposta) as string | undefined
  if (!isTipoPerguntaPersonalizado(tipoBruto)) return null
  return {
    id: String(raw.id ?? novoId()),
    questao: String(raw.questao ?? ''),
    descricao: String(raw.descricao ?? ''),
    tipo: tipoBruto,
    obrigatoria: (raw.obrigatorio ?? raw.obrigatoria) !== false,
    alternativas: Array.isArray(raw.alternativas)
      ? raw.alternativas.map((a) =>
          typeof a === 'string'
            ? a
            : a && typeof a === 'object' && 'descricao' in a
              ? String((a as { descricao: unknown }).descricao ?? '')
              : String(a),
        )
      : [],
  }
}

function normalizarPerguntas(lista: unknown): PerguntaPersonalizada[] {
  if (!Array.isArray(lista)) return []
  return lista
    .map((item) =>
      item && typeof item === 'object'
        ? normalizarPergunta(item as Record<string, unknown>)
        : null,
    )
    .filter((p): p is PerguntaPersonalizada => p != null)
}

function perguntaApiParaUi(p: Pergunta): PerguntaPersonalizada | null {
  const tipo = p.tipo
  if (!isTipoPerguntaPersonalizado(tipo)) return null
  return {
    id: p.id,
    questao: p.descricao ?? '',
    descricao: p.subTitulo?.trim() ?? '',
    tipo,
    obrigatoria: p.obrigatorio !== false,
    alternativas: (p.alternativas ?? [])
      .slice()
      .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
      .map((a) => a.descricao)
      .filter(Boolean),
  }
}

function textosAlternativasParaApi(p: PerguntaPersonalizada): string[] {
  const padrao = alternativasPadraoDoTipo(p.tipo)
  if (padrao) return padrao
  return p.alternativas.map((texto) => texto.trim()).filter(Boolean)
}

export function perguntasUiParaApi(
  perguntas: PerguntaPersonalizada[],
): QuestionarioPersonalizadoPerguntaBody[] {
  return perguntas.map((p, index) => ({
    descricao: p.questao.trim(),
    subTitulo: p.descricao.trim() || null,
    ordem: index + 1,
    tipo: p.tipo,
    obrigatorio: p.obrigatoria,
    alternativas: textosAlternativasParaApi(p).map((descricao, i) => ({
      descricao,
      ordem: i + 1,
    })),
  }))
}

function modeloFromQuestionario(
  q: Questionario,
  perguntas?: PerguntaPersonalizada[],
): ModeloPersonalizado {
  return {
    id: q.id,
    titulo: q.titulo,
    perguntas: perguntas ?? [],
    createdBy: q.createdBy?.trim() || null,
    createdAt: q.createdAt != null ? String(q.createdAt) : new Date().toISOString(),
    dataInicio: q.dataInicio != null ? String(q.dataInicio) : null,
    dataFim: q.dataFim != null ? String(q.dataFim) : null,
    publicado: false,
  }
}

async function fetchQuestionarioPersonalizadoById(id: string): Promise<Questionario> {
  const raw = await nextClient<Questionario | { data: Questionario }>(
    `/api/questionario/personalizado/${encodeURIComponent(id)}`,
  )
  const data = extrairData(raw)
  if (!data?.id) throw new Error('Questionário não encontrado.')
  return data
}

function perguntasFromQuestionario(q: Questionario): PerguntaPersonalizada[] {
  const daRaiz = q.perguntas ?? []
  const dasSecoes = (q.secaos ?? []).flatMap((s) => s.perguntas ?? [])
  const mapa = new Map<string, Pergunta>()
  for (const p of [...daRaiz, ...dasSecoes]) {
    if (p?.id) mapa.set(p.id, p)
  }
  return [...mapa.values()]
    .slice()
    .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
    .map(perguntaApiParaUi)
    .filter((p): p is PerguntaPersonalizada => p != null)
}

export const useQuestionarioPersonalizadoStore = create<QuestionarioPersonalizadoState>(
  (set, get) => ({
    modelos: [],
    rascunho: rascunhoVazio(),
    hydrated: false,
    loadingModelos: false,

    hydrate: () => {
      if (get().hydrated) return
      removerJson(STORAGE_MODELOS_LEGACY_KEY)
      const rascunhoRaw = lerJson<RascunhoEditor>(STORAGE_RASCUNHO_KEY)
      const rascunho: RascunhoEditor = rascunhoRaw
        ? {
            id: rascunhoRaw.id,
            titulo: rascunhoRaw.titulo ?? '',
            perguntas: normalizarPerguntas(rascunhoRaw.perguntas),
          }
        : rascunhoVazio()
      set({ rascunho, hydrated: true })
    },

    carregarModelos: async () => {
      set({ loadingModelos: true })
      try {
        const res = await nextClient<ApiEnvelope<QuestionarioPersonalizadoPaginadoData>>(
          '/api/questionario/personalizado/paginado?page=1&pageSize=100',
        )
        const itens = res.data?.itens ?? []
        const modelos = itens.map((item) =>
          modeloFromQuestionario(item as Questionario, normalizarPerguntas(item.perguntas)),
        )
        set({ modelos, loadingModelos: false })
      } catch (e) {
        set({ loadingModelos: false })
        throw e
      }
    },

    iniciarNovo: (tituloInicial = '') => {
      const rascunho = rascunhoVazio(tituloInicial.trim())
      salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
      set({ rascunho })
    },

    carregarModeloParaEdicao: async (modeloId) => {
      const local = get().modelos.find((m) => m.id === modeloId)
      if (local) {
        const seed: RascunhoEditor = {
          id: local.id,
          titulo: local.titulo,
          perguntas: local.perguntas,
        }
        salvarJson(STORAGE_RASCUNHO_KEY, seed)
        set({ rascunho: seed })
      }

      try {
        const q = await fetchQuestionarioPersonalizadoById(modeloId)
        let perguntas = perguntasFromQuestionario(q)
        if (perguntas.length === 0 && local?.perguntas?.length) {
          perguntas = local.perguntas
        }
        const rascunho: RascunhoEditor = {
          id: q.id,
          titulo: q.titulo,
          perguntas,
        }
        salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
        set({ rascunho })
        return true
      } catch {
        if (local) return true
        return false
      }
    },

    setTituloRascunho: (titulo) => {
      const rascunho = { ...get().rascunho, titulo }
      salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
      set({ rascunho })
    },

    upsertPergunta: (perguntaInput) => {
      const { rascunho } = get()
      const id = perguntaInput.id?.trim() || novoId()
      const padrao = alternativasPadraoDoTipo(perguntaInput.tipo)
      const pergunta: PerguntaPersonalizada = {
        id,
        questao: perguntaInput.questao.trim(),
        descricao: perguntaInput.descricao.trim(),
        tipo: perguntaInput.tipo,
        obrigatoria: perguntaInput.obrigatoria,
        alternativas: padrao
          ? padrao
          : perguntaInput.alternativas.map((a) => a.trim()).filter(Boolean),
      }

      const idx = rascunho.perguntas.findIndex((p) => p.id === id)
      const perguntas =
        idx >= 0
          ? rascunho.perguntas.map((p, i) => (i === idx ? pergunta : p))
          : [...rascunho.perguntas, pergunta]

      const next = { ...rascunho, perguntas }
      salvarJson(STORAGE_RASCUNHO_KEY, next)
      set({ rascunho: next })
    },

    removerPergunta: (perguntaId) => {
      const rascunho = {
        ...get().rascunho,
        perguntas: get().rascunho.perguntas.filter((p) => p.id !== perguntaId),
      }
      salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
      set({ rascunho })
    },

    salvarModelo: async () => {
      const { rascunho } = get()
      if (!rascunho.titulo.trim()) return null
      if (rascunho.perguntas.length === 0) return null

      const perguntasBody = perguntasUiParaApi(rascunho.perguntas)
      const bodyBase: CreateQuestionarioPersonalizadoBody = {
        titulo: rascunho.titulo.trim(),
        status: 'rascunho',
        ativo: true,
        ehModelo: true,
        perguntas: perguntasBody,
      }

      let saved: Questionario
      if (rascunho.id) {
        const res = await nextClient<ApiEnvelope<Questionario>>(
          `/api/questionario/personalizado/${encodeURIComponent(rascunho.id)}`,
          {
            method: 'PATCH',
            body: JSON.stringify({
              titulo: bodyBase.titulo,
              perguntas: perguntasBody,
            }),
          },
        )
        if (!res.data?.id) throw new Error('Não foi possível atualizar o modelo.')
        saved = res.data
      } else {
        const res = await nextClient<ApiEnvelope<Questionario>>(
          '/api/questionario/personalizado',
          {
            method: 'POST',
            body: JSON.stringify(bodyBase),
          },
        )
        if (!res.data?.id) throw new Error('Não foi possível criar o modelo.')
        saved = res.data
      }

      const modelo = modeloFromQuestionario(
        saved,
        rascunho.perguntas.map((p) => ({
          ...p,
          alternativas: [...p.alternativas],
        })),
      )

      const nextRascunho = rascunhoVazio()
      salvarJson(STORAGE_RASCUNHO_KEY, nextRascunho)
      set((state) => {
        const exists = state.modelos.some((m) => m.id === modelo.id)
        const modelos = exists
          ? state.modelos.map((m) => (m.id === modelo.id ? modelo : m))
          : [modelo, ...state.modelos]
        return { modelos, rascunho: nextRascunho }
      })
      return modelo
    },

    descartarRascunho: () => {
      removerJson(STORAGE_RASCUNHO_KEY)
      set({ rascunho: rascunhoVazio() })
    },

    limparSessao: () => {
      removerJson(STORAGE_RASCUNHO_KEY)
      removerJson(STORAGE_MODELOS_LEGACY_KEY)
      set({
        modelos: [],
        rascunho: rascunhoVazio(),
        hydrated: false,
        loadingModelos: false,
      })
    },

    apagarModelo: async (modeloId) => {
      await nextClient(`/api/questionario/personalizado/${encodeURIComponent(modeloId)}`, {
        method: 'DELETE',
      })
      set({ modelos: get().modelos.filter((m) => m.id !== modeloId) })
    },

    publicarModelo: async (modeloId, payload) => {
      await nextClient<ApiEnvelope<Questionario>>('/api/questionario/personalizado/publicar', {
        method: 'POST',
        body: JSON.stringify({
          modeloId,
          titulo: payload.titulo.trim(),
          dataInicio: payload.dataInicio,
          dataFim: payload.dataFim,
        }),
      })
    },
  }),
)
