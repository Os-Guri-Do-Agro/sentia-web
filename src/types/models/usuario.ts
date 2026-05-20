import type { Envio } from "./envio";
import type { UsuarioEmpresa } from "./usuario-empresa";
import type { Suporte } from "./suporte";
import type { MotivoInativacaoUsuario } from "./motivo-inativacao-usuario";

export interface Usuario {
  id: string;
  nome: string | null;
  email: string;
  senha: string | null;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  envios?: Envio[];
  empresas?: UsuarioEmpresa[];
  suportes?: Suporte[];
  motivoInativacaoUsuarios?: MotivoInativacaoUsuario[];
}
