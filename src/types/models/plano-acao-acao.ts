import type { OrigemPlanoAcaoAcao } from "./origem-plano-acao-acao";
import type { StatusPlanoAcaoAcao } from "./status-plano-acao-acao";

export interface PlanoAcaoAcao {
  id: string;
  planoAcaoId: string;
  descricao: string | null;
  origem: OrigemPlanoAcaoAcao;
  responsavel: string | null;
  prazo: Date | string | null;
  /** `null` na API = ação ainda não iniciada (UI: "INICIAR AGORA"). */
  status: StatusPlanoAcaoAcao | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

}
