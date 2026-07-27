import type { PeriodicidadeRevisaoPlano } from '@/types/models/periodicidade-revisao-plano'
import type { PlanoAcaoAcao } from '@/types/models/plano-acao-acao'
import type { PlanoAcaoComunicacao } from '@/types/models/plano-acao-comunicacao'
import type { PlanoAcao } from '@/types/models/plano-acao'

export type PlanoAcaoDetalhe = PlanoAcao & {
  acoes: PlanoAcaoAcao[]
  comunicacao: PlanoAcaoComunicacao | null
}

export type PlanoAcaoResumo = {
  totalAcoes: number
  acoesEmCurso: number
  acoesConcluidas: number
  acoesAtrasadas: number
  progressoGeralPercentual: number
}

export type PlanoAcaoGetResponse = {
  plano: PlanoAcaoDetalhe
  resumo: PlanoAcaoResumo
  comunicacaoRegistrada: boolean
  /** Quando retornado por GET `/plano-acao/questionario/:questionarioId`. */
  questionario?: { status?: string } | null
}

export type PlanoAcaoRevisaoPatchBody = {
  periodicidadeRevisao?: PeriodicidadeRevisaoPlano | null
  proximaRevisao?: string | null
}

export type PlanoAcaoComunicacaoPostBody = {
  dataComunicacao: string
  canalComunicacaoPlanoAcaoId: string
  descricao: string
}

export type PlanoAcaoAcaoPostBody = {
  descricao: string
  origem: 'AUTO' | 'MANUAL'
  /** Texto livre; `null` quando o responsável veio de `/acesso/vinculos`. */
  responsavel?: string | null
  prazo: string
  status: NonNullable<PlanoAcaoAcao['status']>
  /** Vínculo de `/acesso/vinculos` quando o escopo do login é empresa. */
  usuarioEmpresaId?: string
  /** Vínculo de `/acesso/vinculos` quando o escopo do login é centro de custo. */
  usuarioCentroCustoId?: string
}

export type PlanoAcaoAcaoPatchBody = {
  descricao?: string
  responsavel?: string | null
  prazo?: string | null
  status?: NonNullable<PlanoAcaoAcao['status']> | null
  /** `null` remove o vínculo. */
  usuarioEmpresaId?: string | null
  /** `null` remove o vínculo. */
  usuarioCentroCustoId?: string | null
}

export type PlanoAcaoAcaoStatusPatchBody = {
  status: NonNullable<PlanoAcaoAcao['status']>
}
