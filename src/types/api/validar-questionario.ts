import type { TipoQuestionario } from '@/types/models/questionario'

/** `GET /questionario/por-url/:url/validar-questionario` */
export type ValidarQuestionarioData = {
  jaRespondeu?: boolean
  limiteEnviosAtingido?: boolean
  /** Preferencial para branch PERSONALIZADO vs NR1 (sem depender de seções). */
  tipo?: TipoQuestionario | string | null
  titulo?: string | null
  /** Ex.: `publicado` / `PUBLICADO` — normalizado com `parseQuestionarioSituacao`. */
  status?: string | null
}

export type ValidarQuestionarioResponse = {
  success?: boolean
  data?: ValidarQuestionarioData
}
