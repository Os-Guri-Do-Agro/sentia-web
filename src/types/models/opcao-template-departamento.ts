import { SubTemplateDepartamento } from "./sub-template-departamento";
import type { TemplateDepartamento } from "./template-departamento";

export interface OpcaoTemplateDepartamento {
  id: string;
  nome: string;
  ordem: number | null;
  templateDepartamentoId: string | null;
  subTemplateDepartamentoId: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  templateDepartamento?: TemplateDepartamento | null;
  subTemplateDepartamento?: SubTemplateDepartamento | null;
}

