export const QUESTIONNAIRE_NEW_DRAFT_KEY = 'questionnaire-new-draft'
export const QUESTIONNAIRE_NEW_MODELO_KEY = 'questionnaire-new-modelo'

export type QuestionnaireNewDraft = {
  titulo: string
  duracao: string
  dataInicio: string | null
  dataFim: string | null
  urlPersonalizada: string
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
