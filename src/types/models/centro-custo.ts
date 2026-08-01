import type { Empresa } from "./empresa";
import type { Questionario } from "./questionario";
import type { UsuarioCentroCusto } from "./usuario-centro-custo";

export interface CentroCusto {
  id: string;
  empresaId: string;
  nome: string;
  cnpj: string | null;
  /** URL assinada da logo (~1h). Null se o centro ainda não tem logo. */
  logoUrl: string | null;
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa;
  questionarios?: Questionario[];
  usuariosCentroCusto?: UsuarioCentroCusto[];
}
