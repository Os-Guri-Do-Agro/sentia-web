import type { MotivoInativacaoUsuario } from "./motivo-inativacao-usuario";

export interface MotivoInativacao {
  id: string;
  descricao: string;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  motivoInativacaoUsuarios?: MotivoInativacaoUsuario[];
}
