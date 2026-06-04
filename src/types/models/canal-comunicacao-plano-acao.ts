export interface CanalComunicacaoPlanoAcao {
  id: string;
  nome: string;
  ativo: boolean;
  ordem: number | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

}
