import type { TemplateDepartamento as TemplateDepartamentoModel } from "@/types/models/template-departamento";
import type { SubTemplateDepartamento as SubTemplateDepartamentoModel } from "@/types/models/sub-template-departamento";
import type { OpcaoTemplateDepartamento as OpcaoTemplateDepartamentoModel } from "@/types/models/opcao-template-departamento";

export type TemplateDepartamentoOpcao = Omit<
  OpcaoTemplateDepartamentoModel,
  "templateDepartamento" | "subTemplateDepartamento" | "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string | null;
};

export type SubTemplateDepartamento = Omit<
  SubTemplateDepartamentoModel,
  "templateDepartamento" | "opcoes" | "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string | null;
  opcoes: TemplateDepartamentoOpcao[];
};

export type TemplateDepartamento = Omit<
  TemplateDepartamentoModel,
  "subTemplates" | "opcoes" | "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string | null;
  opcoes: TemplateDepartamentoOpcao[];
  subTemplates: SubTemplateDepartamento[];
};

export type TemplateDepartamentoListResponse = {
  success: boolean
  data: TemplateDepartamento[]
}
