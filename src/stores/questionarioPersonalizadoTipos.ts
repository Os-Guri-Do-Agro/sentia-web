import {
  ESCALA_NUMERICA_LABELS,
  ESCALA_REACAO_LABELS,
} from '@/app/components/questionario/tipoPerguntasPersonalizado/escalaReacaoPersonalizado'

export const TIPOS_PERGUNTA_PERSONALIZADO = [
  { id: 'radio', label: 'Radio button (escolha única)', labelCurto: 'Radio button' },
  { id: 'checkbox', label: 'Checkbox (múltipla escolha)', labelCurto: 'Checkbox' },
  { id: 'escala-numerica', label: 'Escala numérica (1 a 10)', labelCurto: 'Escala numérica' },
  { id: 'escala-reacao', label: 'Escala de reação (5 Smiles)', labelCurto: 'Escala de reação' },
  { id: 'texto-livre', label: 'Texto livre (Resposta aberta)', labelCurto: 'Texto livre' },
] as const

export type TipoPerguntaPersonalizadoId =
  (typeof TIPOS_PERGUNTA_PERSONALIZADO)[number]['id']

/** @deprecated Use TIPOS_PERGUNTA_PERSONALIZADO */
export const TIPOS_RESPOSTA_PERSONALIZADO = TIPOS_PERGUNTA_PERSONALIZADO
/** @deprecated Use TipoPerguntaPersonalizadoId */
export type TipoRespostaPersonalizadoId = TipoPerguntaPersonalizadoId

const TIPOS_SET = new Set<string>(TIPOS_PERGUNTA_PERSONALIZADO.map((t) => t.id))

export function isTipoPerguntaPersonalizado(
  tipo: string | null | undefined,
): tipo is TipoPerguntaPersonalizadoId {
  return Boolean(tipo && TIPOS_SET.has(tipo))
}

/**
 * Alternativas fixas geradas no create/patch (escala numérica e smiles).
 * Radio/checkbox usam as digitadas pelo usuário; texto livre não envia opções.
 */
export function alternativasPadraoDoTipo(
  tipo: TipoPerguntaPersonalizadoId | '',
): string[] | null {
  if (tipo === 'escala-numerica') return [...ESCALA_NUMERICA_LABELS]
  if (tipo === 'escala-reacao') return [...ESCALA_REACAO_LABELS]
  return null
}
