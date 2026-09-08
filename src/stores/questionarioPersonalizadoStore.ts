import { create } from 'zustand'

/**
 * Tipos de pergunta do questionário personalizado.
 * Persistidos em `PerguntaPersonalizada.tipo` e, na API, em `Pergunta.tipo`.
 * Ao responder, roteiam para `tipoPerguntasPersonalizado/*` (via PerguntaFieldPersonalizado).
 */
export const TIPOS_PERGUNTA_PERSONALIZADO = [
  { id: 'radio', label: 'Radio button (escolha única)', labelCurto: 'Radio button' },
  { id: 'checkbox', label: 'Checkbox (múltipla escolha)', labelCurto: 'Checkbox' },
  { id: 'escala-numerica', label: 'Escala numérica (0 a 10)', labelCurto: 'Escala numérica' },
  { id: 'escala-reacao', label: 'Escala de reação (5 Smiles)', labelCurto: 'Escala de reação' },
  { id: 'texto-livre', label: 'Texto livre (Resposta aberta)', labelCurto: 'Texto livre' },
] as const

export type TipoPerguntaPersonalizadoId =
  (typeof TIPOS_PERGUNTA_PERSONALIZADO)[number]['id']

/** @deprecated Use TIPOS_PERGUNTA_PERSONALIZADO */
export const TIPOS_RESPOSTA_PERSONALIZADO = TIPOS_PERGUNTA_PERSONALIZADO
/** @deprecated Use TipoPerguntaPersonalizadoId */
export type TipoRespostaPersonalizadoId = TipoPerguntaPersonalizadoId

export type PerguntaPersonalizada = {
  id: string
  questao: string
  descricao: string
  /** Mesmo contrato de `Pergunta.tipo` na API. */
  tipo: TipoPerguntaPersonalizadoId
  obrigatoria: boolean
  /** Opções para radio/checkbox; vazio nos demais tipos. */
  alternativas: string[]
}

export type ModeloPersonalizado = {
  id: string
  titulo: string
  perguntas: PerguntaPersonalizada[]
  createdBy: string | null
  createdAt: string
  /** Preenchido ao publicar (intervalo de coleta). */
  dataInicio: string | null
  dataFim: string | null
  publicado: boolean
}

type RascunhoEditor = {
  id: string | null
  titulo: string
  perguntas: PerguntaPersonalizada[]
}

type QuestionarioPersonalizadoState = {
  modelos: ModeloPersonalizado[]
  rascunho: RascunhoEditor
  hydrated: boolean
  hydrate: () => void
  iniciarNovo: (tituloInicial?: string, createdBy?: string | null) => void
  carregarModeloParaEdicao: (modeloId: string) => boolean
  setTituloRascunho: (titulo: string) => void
  upsertPergunta: (pergunta: Omit<PerguntaPersonalizada, 'id'> & { id?: string }) => void
  removerPergunta: (perguntaId: string) => void
  salvarModelo: (createdBy?: string | null) => ModeloPersonalizado | null
  /** Descarta o rascunho em edição (Zustand + sessionStorage). */
  descartarRascunho: () => void
  /** Limpa rascunho e modelos do Zustand e do sessionStorage. */
  limparSessao: () => void
  apagarModelo: (modeloId: string) => void
  publicarModelo: (modeloId: string, dataInicio: string, dataFim: string, titulo?: string) => void
}

const STORAGE_MODELOS_KEY = 'questionario-personalizado-modelos'
const STORAGE_RASCUNHO_KEY = 'questionario-personalizado-rascunho'

const TIPOS_SET = new Set<string>(TIPOS_PERGUNTA_PERSONALIZADO.map((t) => t.id))

export function isTipoPerguntaPersonalizado(
  tipo: string | null | undefined,
): tipo is TipoPerguntaPersonalizadoId {
  return Boolean(tipo && TIPOS_SET.has(tipo))
}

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
    obrigatoria: Boolean(raw.obrigatoria),
    alternativas: Array.isArray(raw.alternativas)
      ? raw.alternativas.map((a) => String(a))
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

export const useQuestionarioPersonalizadoStore = create<QuestionarioPersonalizadoState>(
  (set, get) => ({
    modelos: [],
    rascunho: rascunhoVazio(),
    hydrated: false,

    hydrate: () => {
      if (get().hydrated) return
      const modelosRaw = lerJson<ModeloPersonalizado[]>(STORAGE_MODELOS_KEY) ?? []
      const rascunhoRaw = lerJson<RascunhoEditor>(STORAGE_RASCUNHO_KEY)

      const modelos = modelosRaw.map((m) => ({
        ...m,
        perguntas: normalizarPerguntas(m.perguntas),
      }))
      const rascunho: RascunhoEditor = rascunhoRaw
        ? {
            id: rascunhoRaw.id,
            titulo: rascunhoRaw.titulo ?? '',
            perguntas: normalizarPerguntas(rascunhoRaw.perguntas),
          }
        : rascunhoVazio()

      set({ modelos, rascunho, hydrated: true })
    },

    iniciarNovo: (tituloInicial = '', _createdBy) => {
      const rascunho = rascunhoVazio(tituloInicial.trim())
      salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
      set({ rascunho })
    },

    carregarModeloParaEdicao: (modeloId) => {
      const modelo = get().modelos.find((m) => m.id === modeloId)
      if (!modelo) return false
      const rascunho: RascunhoEditor = {
        id: modelo.id,
        titulo: modelo.titulo,
        perguntas: modelo.perguntas.map((p) => ({ ...p, alternativas: [...p.alternativas] })),
      }
      salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
      set({ rascunho })
      return true
    },

    setTituloRascunho: (titulo) => {
      const rascunho = { ...get().rascunho, titulo }
      salvarJson(STORAGE_RASCUNHO_KEY, rascunho)
      set({ rascunho })
    },

    upsertPergunta: (perguntaInput) => {
      const { rascunho } = get()
      const id = perguntaInput.id?.trim() || novoId()
      const pergunta: PerguntaPersonalizada = {
        id,
        questao: perguntaInput.questao.trim(),
        descricao: perguntaInput.descricao.trim(),
        tipo: perguntaInput.tipo,
        obrigatoria: perguntaInput.obrigatoria,
        alternativas: perguntaInput.alternativas
          .map((a) => a.trim())
          .filter(Boolean),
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

    salvarModelo: (createdBy = null) => {
      const { rascunho, modelos } = get()
      if (!rascunho.titulo.trim()) return null
      if (rascunho.perguntas.length === 0) return null

      const now = new Date().toISOString()
      const existente = rascunho.id
        ? modelos.find((m) => m.id === rascunho.id)
        : undefined

      const modelo: ModeloPersonalizado = {
        id: existente?.id ?? novoId(),
        titulo: rascunho.titulo.trim(),
        perguntas: rascunho.perguntas.map((p) => ({
          ...p,
          alternativas: [...p.alternativas],
        })),
        createdBy: existente?.createdBy ?? createdBy,
        createdAt: existente?.createdAt ?? now,
        dataInicio: existente?.dataInicio ?? null,
        dataFim: existente?.dataFim ?? null,
        publicado: existente?.publicado ?? false,
      }

      const nextModelos = existente
        ? modelos.map((m) => (m.id === modelo.id ? modelo : m))
        : [modelo, ...modelos]

      const nextRascunho = rascunhoVazio()
      salvarJson(STORAGE_MODELOS_KEY, nextModelos)
      salvarJson(STORAGE_RASCUNHO_KEY, nextRascunho)
      set({ modelos: nextModelos, rascunho: nextRascunho })
      return modelo
    },

    descartarRascunho: () => {
      removerJson(STORAGE_RASCUNHO_KEY)
      set({ rascunho: rascunhoVazio() })
    },

    limparSessao: () => {
      removerJson(STORAGE_RASCUNHO_KEY)
      removerJson(STORAGE_MODELOS_KEY)
      set({ modelos: [], rascunho: rascunhoVazio(), hydrated: false })
    },

    apagarModelo: (modeloId) => {
      const nextModelos = get().modelos.filter((m) => m.id !== modeloId)
      salvarJson(STORAGE_MODELOS_KEY, nextModelos)
      set({ modelos: nextModelos })
    },

    publicarModelo: (modeloId, dataInicio, dataFim, titulo) => {
      const tituloTrim = titulo?.trim()
      const nextModelos = get().modelos.map((m) =>
        m.id === modeloId
          ? {
              ...m,
              dataInicio,
              dataFim,
              publicado: true,
              ...(tituloTrim ? { titulo: tituloTrim } : {}),
            }
          : m,
      )
      salvarJson(STORAGE_MODELOS_KEY, nextModelos)
      set({ modelos: nextModelos })
    },
  }),
)
