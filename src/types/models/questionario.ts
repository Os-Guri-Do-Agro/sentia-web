import type { Empresa } from "./empresa";
import type { CentroCusto } from "./centro-custo";
import type { Pergunta } from "./pergunta";
import type { Secao } from "./secao";
import type { Envio } from "./envio";
import { PlanoAcao } from "./plano-acao";

/** Enum `tipo` do Questionário na API. */
export type TipoQuestionario =
  | "NR1_COPSOQ"
  | "PESQUISA_CLIMA"
  | "PESQUISA_PULSO"
  | "ENPS"
  | "PERSONALIZADO";

export interface Questionario {
  id: string;
  titulo: string;
  descricao: string | null;
  empresaId: string | null;
  centroCustoId: string | null;
  dataInicio: Date | string | null;
  dataFim: Date | string | null;
  dataEmissaoRelatorio: Date | string | null;
  status: string;
  ativo: boolean;
  urlPersonalizada: string | null;
  maximoEnvios: number | null;
  tipo?: TipoQuestionario;
  ehModelo: boolean;
  resumoColaborador: string | null;
  resumoDepartamento: string | null;
  nomeResponsavelInterno: string | null;
  emailResponsavelInterno: string | null;
  colaboradoresConvidados: number | null;
  ehCombinado?: boolean | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  empresa?: Empresa | null;
  centroCusto?: CentroCusto | null;
  perguntas?: Pergunta[];
  secaos?: Secao[];
  envios?: Envio[];
  planoAcao?: PlanoAcao | null;
}

/** Campos agregados em listagens (não são colunas do modelo Prisma). */
export type QuestionarioListagem = Questionario & {
  totalEnvios?: number | null;
};

/**
 * Detalhe do questionário na página de relatório (GET `/questionario/:id`):
 * modelo de domínio + `totalEnvios` opcional + `responsavel` quando a API devolve nesse formato.
 */
export type QuestionarioRelatorioDetalhe = QuestionarioListagem & {
  responsavel?: { nome?: string; email?: string } | null;
};
