import { ESCALA_REACAO_LABELS } from '@/app/components/questionario/tipoPerguntasPersonalizado/escalaReacaoPersonalizado'
import {
  isTipoPerguntaPersonalizado,
  type TipoPerguntaPersonalizadoId,
} from '@/stores/questionarioPersonalizadoTipos'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'

function isEscalaNumericaAlternativas(alts: Alternativa[]): boolean {
  if (alts.length < 2) return false
  return alts.every((a) => /^\d+$/.test(a.descricao.trim()))
}

function isEscalaReacaoAlternativas(alts: Alternativa[]): boolean {
  if (alts.length !== ESCALA_REACAO_LABELS.length) return false
  const labels = new Set(ESCALA_REACAO_LABELS.map((l) => l.toLowerCase()))
  return alts.every((a) => labels.has(a.descricao.trim().toLowerCase()))
}

/**
 * Mapeia `pergunta.tipo` da API (Clima/Pulso/eNPS/personalizado) →
 * id dos componentes em `tipoPerguntasPersonalizado`.
 */
export function mapTipoParaPersonalizado(
  pergunta: Pergunta,
  alternativas: Alternativa[] = pergunta.alternativas ?? [],
  preferEscalaNumerica = false,
): TipoPerguntaPersonalizadoId {
  const tipoRaw = (pergunta.tipo ?? '').trim()
  if (isTipoPerguntaPersonalizado(tipoRaw)) return tipoRaw

  const tipo = tipoRaw.toLowerCase().replace(/_/g, '-')
  if (
    preferEscalaNumerica ||
    tipo === 'escala-numerica' ||
    tipo === 'enps' ||
    isEscalaNumericaAlternativas(alternativas)
  ) {
    return 'escala-numerica'
  }
  if (
    tipo === 'sentimentohoje' ||
    tipo === 'sentimento' ||
    tipo === 'escala-reacao' ||
    isEscalaReacaoAlternativas(alternativas)
  ) {
    return 'escala-reacao'
  }
  if (tipo === 'checkbox' || tipo === 'multipla-escolha') return 'checkbox'
  if (
    tipo === 'textarea' ||
    tipo === 'text' ||
    tipo === 'texto' ||
    tipo === 'texto-livre' ||
    tipo === 'sugestao'
  ) {
    return 'texto-livre'
  }
  if (alternativas.length > 0) return 'radio'
  return 'texto-livre'
}

export function isRespostaTextoLivreTipo(tipo: string | null | undefined): boolean {
  const t = (tipo ?? '').trim().toLowerCase().replace(/[\s_]/g, '-')
  return (
    t === 'textarea' ||
    t === 'text' ||
    t === 'texto' ||
    t === 'texto-livre' ||
    t === 'sugestao'
  )
}
