import type { Questionario } from "./questionario";
import type { Secao } from "./secao";
import type { Resposta } from "./resposta";
import type { Alternativa } from "./alternativa";

export interface Pergunta {
  id: string;
  descricao: string;
  subTitulo?: string | null;
  questionarioId: string;
  secaoId: string | null;
  ordem: number | null;
  tipo: string | null;
  /** Se a pergunta exige resposta. Ausente/`undefined` → tratar como obrigatória. */
  obrigatorio?: boolean | null;
  colWidth?: number | null;
  maxLength?: number | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  questionario?: Questionario;
  secao?: Secao | null;
  respostas?: Resposta[];
  alternativas?: Alternativa[];
}
