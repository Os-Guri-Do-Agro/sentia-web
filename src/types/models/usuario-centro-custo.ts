import type { UsuarioEmpresa } from "./usuario-empresa";
import type { CentroCusto } from "./centro-custo";

export interface UsuarioCentroCusto {
  id: string;
  usuarioEmpresaId: string;
  centroCustoId: string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  usuarioEmpresa?: UsuarioEmpresa;
  centroCusto?: CentroCusto;
}
