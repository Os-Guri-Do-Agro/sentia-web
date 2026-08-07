import type { OrigemPlanoAcaoAcao } from "./origem-plano-acao-acao";
import type { StatusPlanoAcaoAcao } from "./status-plano-acao-acao";

export type TipoResponsavelVinculo = 'EMPRESA' | 'CENTRO_CUSTO'

/** Vínculo de responsável retornado no GET do plano (quando veio de `/acesso/vinculos`). */
export type ResponsavelVinculoPlanoAcao = {
  id: string
  nome: string | null
  tipo: TipoResponsavelVinculo
  centroCusto?: {
    id: string
    nome?: string
    nomeFantasia?: string | null
    razaoSocial?: string | null
  }
}

export interface PlanoAcaoAcao {
  id: string;
  planoAcaoId: string;
  descricao: string | null;
  origem: OrigemPlanoAcaoAcao;
  /** Texto livre; `null` quando há `responsavelVinculo`. */
  responsavel: string | null;
  prazo: Date | string | null;
  /** `null` na API = ação ainda não iniciada (UI: "INICIAR AGORA"). */
  status: StatusPlanoAcaoAcao | null;
  usuarioEmpresaId?: string | null;
  usuarioCentroCustoId?: string | null;
  responsavelVinculo?: ResponsavelVinculoPlanoAcao | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}
