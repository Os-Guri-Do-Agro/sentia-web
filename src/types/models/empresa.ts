import type { CentroCusto } from "./centro-custo";
import type { UsuarioEmpresa } from "./usuario-empresa";
import type { Questionario } from "./questionario";
import type { RepresentanteLegal } from "./representante-legal";
import type { ProfissionalHabilitado } from "./profissional-habilitado";
import type { CnaeSetorSentia } from "./cnae-setor-sentia";

export interface Empresa {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  /** URL assinada da logo (~1h). Null se a empresa ainda não tem logo. */
  logoUrl: string | null;
  matriz: boolean;
  ativo: boolean;
  totalColaboradores: number | null;
  cep: string | null;
  uf: string | null;
  cnaeSetorSentiaId: string | null;
  grauRisco: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  cnaeSetorSentia?: CnaeSetorSentia | null;
  centrosCusto?: CentroCusto[];
  usuariosEmpresa?: UsuarioEmpresa[];
  questionarios?: Questionario[];
  representanteLegal?: RepresentanteLegal | null;
  profissionalHabilitado?: ProfissionalHabilitado | null;
  /** Categorias de atualização trabalhista vinculadas à empresa. */
  categoriasAtualizacao?: { id: string; codigo: string; nome: string }[] | null;
}
