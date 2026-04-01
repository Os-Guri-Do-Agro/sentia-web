export enum QuestionarioSituacao {
  Rascunho = 'rascunho',
  Finalizado = 'finalizado',
  Publicado = 'publicado',
}

export function parseQuestionarioSituacao(value: unknown): QuestionarioSituacao | null {
  if (typeof value !== 'string') return null
  const v = value.trim().toLowerCase()
  const values = Object.values(QuestionarioSituacao) as string[]
  if (values.includes(v)) return v as QuestionarioSituacao
  return null
}
