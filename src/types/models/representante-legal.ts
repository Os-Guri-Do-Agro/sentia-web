import type { Empresa } from "./empresa";

export interface RepresentanteLegal {
  id: string;
  empresaId: string;
  nome: string;
  cpf: string;
  cargo: string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa;
}
