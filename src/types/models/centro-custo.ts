import type { Empresa } from "./empresa";
import type { Questionario } from "./questionario";
import type { UsuarioCentroCusto } from "./usuario-centro-custo";
import type { RepresentanteLegal } from "./representante-legal";
import type { ProfissionalHabilitado } from "./profissional-habilitado";
import type { CnaeSetorSentia } from "./cnae-setor-sentia";

/**
 * Centro de custo (unidade operacional).
 * Campos de compliance espelham `Empresa` e podem ainda não vir da API
 * (paridade backend em andamento) — o front já tipa e faz fallback na matriz.
 */
export interface CentroCusto {
  id: string;
  empresaId: string;
  nome: string;
  cnpj: string | null;
  /** URL assinada da logo (~1h). Null se o centro ainda não tem logo. */
  logoUrl: string | null;
  ativo: boolean;

  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  totalColaboradores?: number | null;
  cep?: string | null;
  uf?: string | null;
  cnaeSetorSentiaId?: string | null;
  grauRisco?: string | null;

  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa;
  cnaeSetorSentia?: CnaeSetorSentia | null;
  representanteLegal?: RepresentanteLegal | null;
  profissionalHabilitado?: ProfissionalHabilitado | null;
  questionarios?: Questionario[];
  usuariosCentroCusto?: UsuarioCentroCusto[];
}

