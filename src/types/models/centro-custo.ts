import type { Empresa } from "./empresa";
import type { Questionario } from "./questionario";
import type { UsuarioCentroCusto } from "./usuario-centro-custo";

export interface CentroCusto {
  id: string;
  empresaId: string;
  nome: string;
  cnpj: string | null;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa;
  questionarios?: Questionario[];
  usuariosCentroCusto?: UsuarioCentroCusto[];
}
