import type { CanalComunicacaoPlanoAcao } from "./canal-comunicacao-plano-acao";

export interface PlanoAcaoComunicacao {
  id: string;
  planoAcaoId: string;
  dataComunicacao: Date | string;
  canalComunicacaoPlanoAcaoId: string;
  descricao: string | null;
  timestamp: Date | string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  canalComunicacaoPlanoAcao?: CanalComunicacaoPlanoAcao;
}
