import {
  QUESTIONNAIRE_NEW_DRAFT_KEY,
  QUESTIONNAIRE_NEW_HYDRATE_KEY,
  QUESTIONNAIRE_NEW_MODELO_KEY,
} from '@/app/(private)/questionnaire/new/constants'
import { useQuestionarioPersonalizadoStore } from '@/stores/questionarioPersonalizadoStore'

const RASCUNHO_SESSION_KEYS = [
  QUESTIONNAIRE_NEW_DRAFT_KEY,
  QUESTIONNAIRE_NEW_MODELO_KEY,
  QUESTIONNAIRE_NEW_HYDRATE_KEY,
  'sentia:questionnaire:new:draft',
]

/** Remove rascunhos de criação de questionário. Não mexe no progresso de respostas. */
export function limparRascunhosQuestionario(): void {
  if (typeof sessionStorage === 'undefined') return
  try {
    for (const key of RASCUNHO_SESSION_KEYS) {
      sessionStorage.removeItem(key)
    }
  } catch {
    // sessionStorage indisponível
  }
  useQuestionarioPersonalizadoStore.getState().limparSessao()
}
