import type { Empresa } from "./empresa";
import type { CentroCusto } from "./centro-custo";

export interface ProfissionalHabilitado {
  id: string;
  /** Presente quando vinculado à empresa; opcional após paridade CC. */
  empresaId?: string | null;
  /** Presente quando vinculado ao centro de custo. */
  centroCustoId?: string | null;
  nome: string;
  especialidade: string;
  tipoDocumento: string;
  ufDocumento: string;
  numeroDocumento: string;
  rqe: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa;
  centroCusto?: CentroCusto;
}
