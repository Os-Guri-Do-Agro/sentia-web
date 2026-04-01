import type { Empresa } from "./empresa";
import type { CentroCusto } from "./centro-custo";
import type { Pergunta } from "./pergunta";
import type { Secao } from "./secao";
import type { Envio } from "./envio";
import type { Usuario } from "./usuario";

export interface Questionario {
  id: string;
  titulo: string;
  descricao: string;
  empresaId: string | null;
  centroCustoId: string | null;
  dataInicio: Date | string | null;
  dataFim: Date | string | null;
  status?: string | null;
  ativo: boolean;
  urlPersonalizada?: string | null;
  totalEnvios?: number | null;
  responsavelId: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
  
  responsavel?: Usuario | null;
  empresa?: Empresa | null;
  centroCusto?: CentroCusto | null;
  perguntas?: Pergunta[];
  secaos?: Secao[];
  envios?: Envio[];
}
