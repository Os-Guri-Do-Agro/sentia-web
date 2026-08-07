import type { CentroCusto } from '@/types/models/centro-custo'
import type { CnaeSetorSentia } from '@/types/models/cnae-setor-sentia'
import type { Empresa } from '@/types/models/empresa'
import type { ProfissionalHabilitado } from '@/types/models/profissional-habilitado'
import type { Questionario } from '@/types/models/questionario'
import type { RepresentanteLegal } from '@/types/models/representante-legal'

export type RotuloEscopoOperacional = 'Empresa' | 'Centro de custo'

/** Questionário vinculado a centro de custo (unidade). */
export function questionarioEhEscopoCentroCusto(
  q: Pick<Questionario, 'centroCustoId'> | null | undefined,
): boolean {
  return Boolean(q?.centroCustoId?.trim())
}

export function rotuloEscopoOperacional(
  q: Pick<Questionario, 'centroCustoId'> | null | undefined,
): RotuloEscopoOperacional {
  return questionarioEhEscopoCentroCusto(q) ? 'Centro de custo' : 'Empresa'
}

export function rotuloEscopoPorJwtCentroCustoId(
  centroCustoId: string | null | undefined,
): RotuloEscopoOperacional {
  return centroCustoId?.trim() ? 'Centro de custo' : 'Empresa'
}

/** Texto possessivo curto para copy de Exposição (“sua empresa” / “seu centro de custo”). */
export function possessivoEscopo(rotulo: RotuloEscopoOperacional): string {
  return rotulo === 'Centro de custo' ? 'seu centro de custo' : 'sua empresa'
}

/**
 * Cadastro exibido no laudo / completar dados.
 * Em escopo CC: prioriza campos do centro; fallback na empresa (matriz) enquanto a API não devolve compliance no CC.
 */
export type DadosCadastroEscopo = {
  cnpj: string | null
  razaoSocial: string | null
  nomeFantasia: string | null
  cep: string | null
  uf: string | null
  totalColaboradores: number | null
  cnaeSetorSentiaId: string | null
  grauRisco: string | null
  cnaeSetorSentia: CnaeSetorSentia | null
  representanteLegal: RepresentanteLegal | null
  profissionalHabilitado: ProfissionalHabilitado | null
  /** Id da empresa (matriz) quando existir — ainda usado no payload enquanto a API grava compliance nela. */
  empresaId: string | null
  centroCustoId: string | null
  /** Referências brutas para montar payload. */
  empresa: Empresa | null
  centroCusto: CentroCusto | null
}

function strOrNull(v: unknown): string | null {
  if (v == null) return null
  const s = String(v).trim()
  return s === '' ? null : s
}

export function dadosCadastroDoQuestionario(
  q: Questionario | null | undefined,
): DadosCadastroEscopo | null {
  if (!q) return null

  const emp = q.empresa ?? null
  const cc = q.centroCusto ?? null
  const escopoCc = questionarioEhEscopoCentroCusto(q)

  if (escopoCc) {
    const cnaeCc = cc?.cnaeSetorSentia ?? null
    const cnaeEmp = emp?.cnaeSetorSentia ?? null
    return {
      cnpj: strOrNull(cc?.cnpj) ?? strOrNull(emp?.cnpj),
      razaoSocial:
        strOrNull(cc?.razaoSocial) ?? strOrNull(cc?.nome) ?? strOrNull(emp?.razaoSocial),
      nomeFantasia: strOrNull(cc?.nomeFantasia) ?? strOrNull(emp?.nomeFantasia),
      cep: strOrNull(cc?.cep) ?? strOrNull(emp?.cep),
      uf: strOrNull(cc?.uf) ?? strOrNull(emp?.uf),
      totalColaboradores:
        cc?.totalColaboradores != null ? cc.totalColaboradores : (emp?.totalColaboradores ?? null),
      cnaeSetorSentiaId:
        strOrNull(cc?.cnaeSetorSentiaId) ??
        strOrNull(cnaeCc?.id) ??
        strOrNull(emp?.cnaeSetorSentiaId) ??
        strOrNull(cnaeEmp?.id),
      grauRisco:
        strOrNull(cc?.grauRisco) ??
        (cnaeCc?.grauRiscoNr4 != null ? String(cnaeCc.grauRiscoNr4) : null) ??
        strOrNull(emp?.grauRisco) ??
        (cnaeEmp?.grauRiscoNr4 != null ? String(cnaeEmp.grauRiscoNr4) : null),
      cnaeSetorSentia: cnaeCc ?? cnaeEmp,
      representanteLegal: cc?.representanteLegal ?? emp?.representanteLegal ?? null,
      profissionalHabilitado: cc?.profissionalHabilitado ?? emp?.profissionalHabilitado ?? null,
      empresaId: emp?.id ?? strOrNull(q.empresaId) ?? strOrNull(cc?.empresaId),
      centroCustoId: cc?.id ?? strOrNull(q.centroCustoId),
      empresa: emp,
      centroCusto: cc,
    }
  }

  if (!emp?.id && !q.empresaId) return null

  return {
    cnpj: strOrNull(emp?.cnpj),
    razaoSocial: strOrNull(emp?.razaoSocial),
    nomeFantasia: strOrNull(emp?.nomeFantasia),
    cep: strOrNull(emp?.cep),
    uf: strOrNull(emp?.uf),
    totalColaboradores: emp?.totalColaboradores ?? null,
    cnaeSetorSentiaId: strOrNull(emp?.cnaeSetorSentiaId) ?? strOrNull(emp?.cnaeSetorSentia?.id),
    grauRisco:
      strOrNull(emp?.grauRisco) ??
      (emp?.cnaeSetorSentia?.grauRiscoNr4 != null
        ? String(emp.cnaeSetorSentia.grauRiscoNr4)
        : null),
    cnaeSetorSentia: emp?.cnaeSetorSentia ?? null,
    representanteLegal: emp?.representanteLegal ?? null,
    profissionalHabilitado: emp?.profissionalHabilitado ?? null,
    empresaId: emp?.id ?? strOrNull(q.empresaId),
    centroCustoId: null,
    empresa: emp,
    centroCusto: null,
  }
}

export function cadastroEstaIncompleto(
  dados: DadosCadastroEscopo | null,
  q:
    | (Questionario & { responsavel?: { nome?: string; email?: string } | null })
    | null
    | undefined,
): boolean {
  if (!dados || !q) return false
  const semCepUf = !dados.cep?.trim() && !dados.uf?.trim()
  const semCnae = !dados.cnaeSetorSentiaId?.trim()
  const semGrauRisco = !dados.grauRisco?.trim()
  const semUf = !dados.uf?.trim()
  const nomeResp = q.nomeResponsavelInterno?.trim() || q.responsavel?.nome?.trim() || ''
  const emailResp = q.emailResponsavelInterno?.trim() || q.responsavel?.email?.trim() || ''
  const semColaboradoresConvidados = !q.colaboradoresConvidados
  const semRep =
    !dados.representanteLegal?.nome?.trim() ||
    !dados.representanteLegal?.cpf?.trim() ||
    !dados.representanteLegal?.cargo?.trim()

  return (
    semCepUf ||
    semCnae ||
    semGrauRisco ||
    !nomeResp ||
    !emailResp ||
    semUf ||
    semRep ||
    semColaboradoresConvidados
  )
}

