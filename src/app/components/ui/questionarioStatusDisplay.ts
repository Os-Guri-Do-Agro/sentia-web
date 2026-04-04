import { formatQuestionarioDataCurtaPtBR } from '@/app/service/questionarioDataFormat'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'

export type QuestionarioStatusVariant = 'finalizado' | 'prazo' | 'neutro'

const SITUACAO_LABEL_PT: Record<QuestionarioSituacao, string> = {
  [QuestionarioSituacao.Rascunho]: 'Rascunho',
  [QuestionarioSituacao.Publicado]: 'Publicado',
  [QuestionarioSituacao.Finalizado]: 'Finalizado',
}

export function getQuestionarioStatusDisplay(item: {
  dataFim?: Date | string | null
  status?: string | null
}): { label: string; variant: QuestionarioStatusVariant; isFinalizado: boolean } {
  const status = parseQuestionarioSituacao(item.status)
  const isFinalizado = status === QuestionarioSituacao.Finalizado
  const dataFimIso = item.dataFim != null ? String(item.dataFim) : null

  if (isFinalizado) {
    return { label: SITUACAO_LABEL_PT[QuestionarioSituacao.Finalizado], variant: 'finalizado', isFinalizado: true }
  }

  if (dataFimIso) {
    const dataFmt = formatQuestionarioDataCurtaPtBR(dataFimIso)
    if (dataFmt) {
      return { label: `Até ${dataFmt}`, variant: 'prazo', isFinalizado: false }
    }
  }

  if (status === QuestionarioSituacao.Publicado) {
    return {
      label: SITUACAO_LABEL_PT[QuestionarioSituacao.Publicado],
      variant: 'prazo',
      isFinalizado: false,
    }
  }

  if (status === QuestionarioSituacao.Rascunho) {
    return {
      label: SITUACAO_LABEL_PT[QuestionarioSituacao.Rascunho],
      variant: 'neutro',
      isFinalizado: false,
    }
  }

  const fallback =
    typeof item.status === 'string' && item.status.trim() ? item.status.trim() : '—'
  return {
    label: fallback,
    variant: 'neutro',
    isFinalizado: false,
  }
}

export function formatTotalRespostas(total: number): string {
  const n = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0
  return n === 1 ? '1 resposta' : `${n} respostas`
}
