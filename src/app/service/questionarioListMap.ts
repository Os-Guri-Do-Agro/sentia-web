import type { QuestionarioListagem as QuestionarioApi } from '@/types/models/questionario'
import type { QuestionarioStatusVariant } from '@/app/components/ui/questionarioStatusDisplay'
import {
  formatTotalRespostas,
  getQuestionarioStatusDisplay,
} from '@/app/components/ui/questionarioStatusDisplay'
import {
  formatQuestionarioDataCurtaPtBR,
  formatQuestionarioDataListaPtBR,
} from '@/app/service/questionarioDataFormat'
import type { QuestListItem } from '@/app/components/ui/questList'
import type { Questionario as QuestTableRow } from '@/app/components/ui/questTableList'

export type QuestionarioListRow = {
  id: string
  titulo: string
  /** Campo futuro na API; por enquanto sempre NR-1. */
  tipo: string
  dataLista: string
  dataCurta: string
  respostasLabel: string
  statusLabel: string
  statusVariant: QuestionarioStatusVariant
  isFinalizado: boolean
  urlPersonalizada: string
  ativo: boolean
  createdBy: string | null
  createdAt: string | null
  ehCombinado: boolean
}

export function mapQuestionarioToListRow(item: QuestionarioApi): QuestionarioListRow {
  const dataInicio = item.dataInicio != null ? String(item.dataInicio) : null
  const status = getQuestionarioStatusDisplay(item)
  const total = item.totalEnvios ?? item.envios?.length ?? 0
  return {
    id: item.id,
    titulo: item.titulo,
    tipo: 'NR-1',
    dataLista: formatQuestionarioDataListaPtBR(dataInicio),
    dataCurta: formatQuestionarioDataCurtaPtBR(dataInicio) || '—',
    respostasLabel: formatTotalRespostas(total),
    statusLabel: status.label,
    statusVariant: status.variant,
    isFinalizado: status.isFinalizado,
    urlPersonalizada: item.urlPersonalizada?.trim() ?? '',
    ativo: item.ativo,
    createdBy: item.createdBy?.trim() || null,
    createdAt: item.createdAt != null ? String(item.createdAt) : null,
    ehCombinado: item.ehCombinado === true,
  }
}

export function listRowToQuestListItem(row: QuestionarioListRow): QuestListItem {
  return {
    id: row.id,
    title: row.titulo,
    data: row.dataCurta,
    respostasLabel: row.respostasLabel,
    statusLabel: row.statusLabel,
    statusVariant: row.statusVariant,
    isFinalizado: row.isFinalizado,
    urlPersonalizada: row.urlPersonalizada,
    ativo: row.ativo,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
  }
}

export function listRowToQuestTableRow(row: QuestionarioListRow): QuestTableRow {
  return {
    id: row.id,
    nome: row.titulo,
    tipo: row.tipo,
    lancamento: row.dataLista,
    respostasLabel: row.respostasLabel,
    statusLabel: row.statusLabel,
    statusVariant: row.statusVariant,
    isFinalizado: row.isFinalizado,
    urlPersonalizada: row.urlPersonalizada,
    ativo: row.ativo,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    ehCombinado: row.ehCombinado,
  }
}

export function mapQuestionarioToQuestListItem(item: QuestionarioApi): QuestListItem {
  return listRowToQuestListItem(mapQuestionarioToListRow(item))
}

export function mapQuestionarioToQuestTableRow(item: QuestionarioApi): QuestTableRow {
  return listRowToQuestTableRow(mapQuestionarioToListRow(item))
}
