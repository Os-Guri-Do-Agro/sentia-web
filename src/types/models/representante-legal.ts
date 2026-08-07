import type { Empresa } from "./empresa";
import type { CentroCusto } from "./centro-custo";

export interface RepresentanteLegal {
  id: string;
  /** Presente quando vinculado à empresa; opcional após paridade CC. */
  empresaId?: string | null;
  /** Presente quando vinculado ao centro de custo. */
  centroCustoId?: string | null;
  nome: string;
  cpf: string;
  cargo: string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa;
  centroCusto?: CentroCusto;
}
