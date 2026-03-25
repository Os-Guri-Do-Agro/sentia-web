import type { PapelEmpresa } from "./papel-empresa";
import type { Usuario } from "./usuario";
import type { Empresa } from "./empresa";
import type { UsuarioCentroCusto } from "./usuario-centro-custo";

export interface UsuarioEmpresa {
  id: string;
  usuarioId: string;
  empresaId: string;
  papel: PapelEmpresa;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  usuario?: Usuario;
  empresa?: Empresa;
  centrosAlocados?: UsuarioCentroCusto[];
}
