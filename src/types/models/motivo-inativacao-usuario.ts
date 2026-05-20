import type { MotivoInativacao } from "./motivo-inativacao";
import type { Usuario } from "./usuario";

export interface MotivoInativacaoUsuario {
  id: string;
  motivoInativacaoId: string;
  usuarioId: string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  motivoInativacao?: MotivoInativacao;
  usuario?: Usuario;
}
