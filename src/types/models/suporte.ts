import type { Usuario } from "./usuario";

export interface Suporte {
  id: string;
  mensagem: string;
  usuarioId: string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  usuario?: Usuario;
}
