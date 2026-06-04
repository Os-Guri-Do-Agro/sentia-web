import type { PeriodicidadeRevisaoPlano } from "./periodicidade-revisao-plano";
import type { Questionario } from "./questionario";

export interface PlanoAcao {
  id: string;
  questionarioId: string;
  periodicidadeRevisao: PeriodicidadeRevisaoPlano | null;
  proximaRevisao: Date | string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  questionario?: Questionario;
}
