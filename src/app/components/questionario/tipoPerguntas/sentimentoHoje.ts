import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from 'lucide-react'

/**
 * Escala fixa da pergunta tipo `sentimentoHoje` (ordem das alternativas na API / preview).
 * Índice 0 = Muito mal (Angry) … 4 = Muito bem (Laugh) — igual a `PerguntaSentimentoHoje`.
 */
export const SENTIMENTO_HOJE_LABELS = [
  'Muito mal',
  'Mal',
  'Médio',
  'Bem',
  'Muito bem',
] as const

export type SentimentoHojeLabel = (typeof SENTIMENTO_HOJE_LABELS)[number]

/** Ícones por índice da alternativa (ordem 1–5 no questionário). */
export const SENTIMENTO_HOJE_ICONES: LucideIcon[] = [Angry, Frown, Meh, Smile, Laugh]

/** Cores para gráficos/legenda do relatório (mesma ordem dos ícones: Muito mal → Muito bem). */
export const SENTIMENTO_HOJE_CORES = [
  '#DA8882', // Muito mal — vermelho
  '#E1B793', // Mal — laranja
  '#D6D07E', // Médio — amarelo
  '#8DD7B5', // Bem — verde claro
  '#30C37F', // Muito bem — verde escuro
] as const

/** Rótulos na aba Gestão emocional (Insights e Riscos). */
export const SENTIMENTO_GESTAO_EMOCIONAL_LABELS = [
  'Muito Negativo',
  'Negativo',
  'Neutro',
  'Positivo',
  'Muito positivo',
] as const

export function labelGestaoEmocional(nivel?: string): string {
  const indice = indiceSentimentoHoje(nivel)
  return SENTIMENTO_GESTAO_EMOCIONAL_LABELS[indice] ?? nivel?.trim() ?? ''
}

const SENTIMENTO_HOJE_INDICE: Record<string, number> = {
  'muito mal': 0,
  'muito negativo': 0,
  mal: 1,
  negativo: 1,
  medio: 2,
  neutro: 2,
  bem: 3,
  positivo: 3,
  'muito bem': 4,
  'muito positivo': 4,
}

export function normalizarLabelSentimento(tipo: string): string {
  return tipo
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
}

export function indiceSentimentoHoje(tipo?: string): number {
  if (!tipo?.trim()) return 2
  const k = normalizarLabelSentimento(tipo)
  if (k in SENTIMENTO_HOJE_INDICE) return SENTIMENTO_HOJE_INDICE[k]
  return 2
}

/** Ordem do questionário: Muito mal → Muito bem (esquerda → direita). */
export function compararSentimentoHoje(a?: string, b?: string): number {
  return indiceSentimentoHoje(a) - indiceSentimentoHoje(b)
}

/** Legenda do relatório: Muito bem → Muito mal (mais feliz no topo). */
export function compararSentimentoHojeMelhorPrimeiro(a?: string, b?: string): number {
  return indiceSentimentoHoje(b) - indiceSentimentoHoje(a)
}
