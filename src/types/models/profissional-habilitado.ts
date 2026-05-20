import type { Empresa } from "./empresa";

export interface ProfissionalHabilitado {
  id: string;
  empresaId: string;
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
}
