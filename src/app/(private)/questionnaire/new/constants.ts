export const QUESTIONNAIRE_NEW_DRAFT_KEY = 'questionnaire-new-draft'
export const QUESTIONNAIRE_NEW_MODELO_KEY = 'questionnaire-new-modelo'
export const QUESTIONNAIRE_NEW_HYDRATE_KEY = 'questionnaire-new-hydrate'

export type QuestionnaireNewDraft = {
  titulo: string
  duracao: string
  dataInicio: string | null
  dataFim: string | null
  urlPersonalizada: string
  modeloLabel?: string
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
