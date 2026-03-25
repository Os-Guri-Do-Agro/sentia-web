import type { Pergunta } from "./pergunta";
import type { Envio } from "./envio";
import type { Alternativa } from "./alternativa";

export interface Resposta {
  id: string;
  valor: string | null;
  envioId: string;
  perguntaId: string;
  alternativaId: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  pergunta?: Pergunta;
  envio?: Envio;
  alternativa?: Alternativa | null;
}
