import type { Questionario } from "./questionario";
import type { Pergunta } from "./pergunta";

export interface Secao {
  id: string;
  descricao?: string | null;
  nome?: string | null;
  icone?: string | null;
  ordem: number | null;
  questionarioId: string;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  questionario?: Questionario;
  perguntas?: Pergunta[];
}
