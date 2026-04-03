import type { Pergunta } from "./pergunta";
import type { Resposta } from "./resposta";

export interface Alternativa {
  id: string;
  descricao: string;
  perguntaId: string;
  score: number | null;
  ordem: number | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  pergunta?: Pergunta;
  respostas?: Resposta[];
}
