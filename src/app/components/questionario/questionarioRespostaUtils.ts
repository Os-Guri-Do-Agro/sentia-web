import type { Alternativa } from '@/types/models/alternativa'
import type { Secao } from '@/types/models/secao'

export const STORAGE_VERSION = 1 as const

export type StoredProgress = {
  v: typeof STORAGE_VERSION
  urlPersonalizada: string
  sectionIds: string[]
  currentSectionIndex: number
  questionarioTitulo: string
  answers: Record<string, string>
}

export function storageKeyForUrl(url: string, userScope?: string | null) {
  const scope = userScope?.trim()
  if (!scope) return `sentia-questionario:${url}`
  return `sentia-questionario:${scope}:${url}`
}

export function questionarioStartedSessionKey(url: string, userScope?: string | null) {
  const scope = userScope?.trim()
  if (!scope) return `sentia-questionario-started:${url}`
  return `sentia-questionario-started:${scope}:${url}`
}

export const QUESTIONARIO_FORCE_INTRO_PARAM = 'intro'

export function clearQuestionarioClientState(url: string, userScope?: string | null) {
  try {
    sessionStorage.removeItem(questionarioStartedSessionKey(url, userScope))
    localStorage.removeItem(storageKeyForUrl(url, userScope))
    sessionStorage.removeItem(questionarioStartedSessionKey(url))
    localStorage.removeItem(storageKeyForUrl(url))
  } catch {
    // ignore storage errors
  }
}

export function normalizeSecoesPayload(data: unknown): Secao[] {
  if (Array.isArray(data)) return data as Secao[]
  if (data && typeof data === 'object') {
    const o = data as Record<string, unknown>
    if (Array.isArray(o.data)) return o.data as Secao[]
    if (Array.isArray(o.secoes)) return o.secoes as Secao[]
    if (Array.isArray(o.itens)) return o.itens as Secao[]
  }
  return []
}

export function normalizeSecaoDetalhe(data: unknown): Secao {
  let root: unknown = data
  if (root && typeof root === 'object') {
    const o = root as Record<string, unknown>
    if (o.data != null && typeof o.data === 'object' && !Array.isArray(o.data)) {
      root = o.data
    } else if (o.secao != null && typeof o.secao === 'object' && !Array.isArray(o.secao)) {
      root = o.secao
    }
  }
  const obj = root as Record<string, unknown>
  const base = (root && typeof root === 'object' ? root : {}) as Secao
  const perguntasRaw = obj.perguntas ?? obj.Perguntas
  const perguntas = Array.isArray(perguntasRaw) ? (perguntasRaw as Secao['perguntas']) : undefined
  if (perguntas) {
    return { ...base, perguntas }
  }
  return base
}

export function sortByOrdem<T extends { ordem: number | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.ordem ?? 1e6) - (b.ordem ?? 1e6))
}

export function sortAlternativas(alts: Alternativa[]): Alternativa[] {
  return [...alts].sort((a, b) => {
    const byOrdem = (a.ordem ?? 1e6) - (b.ordem ?? 1e6)
    if (byOrdem !== 0) return byOrdem
    const sx = a.score
    const sy = b.score
    if (sx != null && sy != null) return sx - sy
    if (sx != null) return -1
    if (sy != null) return 1
    return a.descricao.localeCompare(b.descricao, 'pt-BR')
  })
}

export function sameSectionOrder(saved: string[], fromApi: string[]) {
  if (saved.length !== fromApi.length) return false
  return saved.every((id, i) => id === fromApi[i])
}
