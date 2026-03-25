import type { CentroCusto } from "./centro-custo";
import type { UsuarioEmpresa } from "./usuario-empresa";
import type { Questionario } from "./questionario";

export interface Empresa {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  matriz: boolean;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  centrosCusto?: CentroCusto[];
  usuariosEmpresa?: UsuarioEmpresa[];
  questionarios?: Questionario[];
}
