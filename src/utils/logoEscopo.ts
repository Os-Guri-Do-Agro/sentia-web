import type { QuestionarioRelatorioDetalhe } from '@/types/models/questionario'

/** Prioriza identidade/logo do centro de custo; fallback na empresa. */
export function logoDoQuestionario(questionario: QuestionarioRelatorioDetalhe | null | undefined): {
  logoUrl: string | null
  nomeFantasia: string | null
  razaoSocial: string | null
} {
  const centro = questionario?.centroCusto
  const empresa = questionario?.empresa
  return {
    logoUrl: centro?.logoUrl?.trim() || empresa?.logoUrl?.trim() || null,
    nomeFantasia:
      centro?.nomeFantasia?.trim() ||
      empresa?.nomeFantasia?.trim() ||
      centro?.nome?.trim() ||
      null,
    razaoSocial: centro?.razaoSocial?.trim() || empresa?.razaoSocial?.trim() || null,
  }
}
