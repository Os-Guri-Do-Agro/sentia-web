import type { Envio } from "./envio";
import type { UsuarioEmpresa } from "./usuario-empresa";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  envios?: Envio[];
  empresas?: UsuarioEmpresa[];
}
