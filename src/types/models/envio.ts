import type { Questionario } from "./questionario";
import type { Usuario } from "./usuario";
import type { Resposta } from "./resposta";

export interface Envio {
  id: string;
  questionarioId: string;
  usuarioId: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  questionario?: Questionario;
  usuario?: Usuario | null;
  respostas?: Resposta[];
}
