export type EnvioMeQuestionarioEmpresa = {
  razaoSocial: string
  nomeFantasia: string | null
} | null

export type EnvioMeQuestionarioCentroCusto = {
  razaoSocial: string | null
  nomeFantasia: string | null
} | null

export type EnvioMeQuestionario = {
  titulo: string
  empresa: EnvioMeQuestionarioEmpresa
  centroCusto: EnvioMeQuestionarioCentroCusto
}

export type EnvioMeItem = {
  id: string
  questionarioId: string
  usuarioId: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: string | null
  updatedBy: string | null
  questionario: EnvioMeQuestionario
}
