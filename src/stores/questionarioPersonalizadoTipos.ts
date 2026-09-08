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

const TIPOS_SET = new Set<string>(TIPOS_PERGUNTA_PERSONALIZADO.map((t) => t.id))

export function isTipoPerguntaPersonalizado(
  tipo: string | null | undefined,
): tipo is TipoPerguntaPersonalizadoId {
  return Boolean(tipo && TIPOS_SET.has(tipo))
}
