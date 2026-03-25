import type { Questionario } from "./questionario";
import type { Secao } from "./secao";
import type { Resposta } from "./resposta";
import type { Alternativa } from "./alternativa";

export interface Pergunta {
  id: string;
  descricao: string;
  questionarioId: string;
  secaoId: string | null;
  ordem: number | null;
  tipo: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  questionario?: Questionario;
  secao?: Secao | null;
  respostas?: Resposta[];
  alternativas?: Alternativa[];
}
