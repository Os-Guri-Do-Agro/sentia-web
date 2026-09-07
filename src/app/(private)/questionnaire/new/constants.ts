export const QUESTIONNAIRE_NEW_DRAFT_KEY = 'questionnaire-new-draft'
export const QUESTIONNAIRE_NEW_MODELO_KEY = 'questionnaire-new-modelo'
export const QUESTIONNAIRE_NEW_HYDRATE_KEY = 'questionnaire-new-hydrate'

export const QUESTIONNAIRE_NEW_TIPOS = [
  { id: 'nr1-copsoq', label: 'NR1 / COPSOQ' },
  { id: 'templates', label: 'TEMPLATES' },
  { id: 'personalizado', label: 'PERSONALIZADO' },
] as const

export type QuestionnaireNewTipoId = (typeof QUESTIONNAIRE_NEW_TIPOS)[number]['id']

export const QUESTIONNAIRE_NEW_TIPO_DEFAULT: QuestionnaireNewTipoId = 'nr1-copsoq'

export function isQuestionnaireNewTipoId(value: unknown): value is QuestionnaireNewTipoId {
  return (
    value === 'nr1-copsoq' ||
    value === 'templates' ||
    value === 'personalizado'
  )
}

export type QuestionnaireNewDraft = {
  titulo: string
  duracao: string
  dataInicio: string | null
  dataFim: string | null
  urlPersonalizada: string
  modeloLabel?: string
  tipo?: QuestionnaireNewTipoId
}

export function formatModeloSelecionadoLabel(modelo: ModeloSelecionado): string {
  return modelo.subTemplateNome
    ? `${modelo.templateNome} — ${modelo.subTemplateNome}`
    : modelo.templateNome
}

export type ModeloSelecionado = {
  templateId: string
  templateNome: string
  subTemplateId: string | null
  subTemplateNome: string | null
  subTemplateIdsMesclados?: string[]
  descricoes: string[]
  customOpcoes?: Array<{
    id: string
    nome: string
    subTemplateId: string | null
  }>
}
