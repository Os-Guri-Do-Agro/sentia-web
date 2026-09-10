import type { TipoQuestionario } from '@/types/models/questionario'

const LABELS: Record<TipoQuestionario, string> = {
  NR1_COPSOQ: 'NR-1',
  PESQUISA_CLIMA: 'CLIMA',
  PESQUISA_PULSO: 'PULSO',
  ENPS: 'eNPS',
  PERSONALIZADO: 'PERS.',
}

export function isTipoQuestionario(value: unknown): value is TipoQuestionario {
  return (
    value === 'NR1_COPSOQ' ||
    value === 'PESQUISA_CLIMA' ||
    value === 'PESQUISA_PULSO' ||
    value === 'ENPS' ||
    value === 'PERSONALIZADO'
  )
}

/** Label curta para tags de listagem. Desconhecidos caem em NR-1 (legado). */
export function labelTipoQuestionario(tipo: string | null | undefined): string {
  if (isTipoQuestionario(tipo)) return LABELS[tipo]
  return LABELS.NR1_COPSOQ
}

export function normalizeTipoQuestionario(
  tipo: string | null | undefined,
): TipoQuestionario {
  if (isTipoQuestionario(tipo)) return tipo
  return 'NR1_COPSOQ'
}
