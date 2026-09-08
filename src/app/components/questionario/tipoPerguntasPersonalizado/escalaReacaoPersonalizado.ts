/**
 * Escala fixa da pergunta tipo `escala-reacao` (5 smiles).
 * Ordem = ícones em `PerguntaEscalaReacaoPersonalizado` (esquerda → direita):
 * 0 esgotado … 4 a dar o meu melhor.
 */
export const ESCALA_REACAO_LABELS = [
  'Esgotado(a)',
  'Desmotivado(a)',
  'No piloto automático',
  'Motivado(a)',
  'A dar o meu melhor',
] as const

export type EscalaReacaoLabel = (typeof ESCALA_REACAO_LABELS)[number]

/** Alternativas 1–10 da pergunta tipo `escala-numerica`. */
export const ESCALA_NUMERICA_LABELS = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
] as const
