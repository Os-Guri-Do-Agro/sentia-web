import type { SubTemplateDepartamento } from "./sub-template-departamento";
import type { OpcaoTemplateDepartamento } from "./opcao-template-departamento";

export interface TemplateDepartamento {
  id: string;
  nome: string;
  ordem: number;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  subTemplates?: SubTemplateDepartamento[];
  opcoes?: OpcaoTemplateDepartamento[];
}


