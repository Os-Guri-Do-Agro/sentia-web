import type { QuestionarioRelatorioDetalhe } from '@/types/models/questionario'

/** Prioriza `centroCusto.logoUrl`; se null, usa `empresa.logoUrl`. */
export function logoDoQuestionario(questionario: QuestionarioRelatorioDetalhe | null | undefined): {
  logoUrl: string | null
  nomeFantasia: string | null
  razaoSocial: string | null
} {
  const centro = questionario?.centroCusto
  const empresa = questionario?.empresa
  return {
    logoUrl: centro?.logoUrl?.trim() || empresa?.logoUrl?.trim() || null,
    nomeFantasia: empresa?.nomeFantasia?.trim() || centro?.nome?.trim() || null,
    razaoSocial: empresa?.razaoSocial?.trim() || null,
  }
}
