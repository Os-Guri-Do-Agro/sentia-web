import type { TemplateDepartamento } from "./template-departamento";
import type { OpcaoTemplateDepartamento } from "./opcao-template-departamento";

export interface SubTemplateDepartamento {
  id: string;
  templateDepartamentoId: string;
  nome: string;
  ordem: number;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  templateDepartamento?: TemplateDepartamento;
  opcoes?: OpcaoTemplateDepartamento[];
}

