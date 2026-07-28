export type HomeAbaId = 'questionarios' | 'painel' | 'planos-acao'

export const ABAS_HOME: { id: HomeAbaId; label: string }[] = [
  { id: 'questionarios', label: 'Meus Questionários' },
  { id: 'painel', label: 'Painel Geral de controle' },
  { id: 'planos-acao', label: 'Meus Planos de Ação' },
]

export const HOME_ABA_DEFAULT: HomeAbaId = 'questionarios'

export function homeAbaHref(aba: HomeAbaId): string {
  if (aba === HOME_ABA_DEFAULT) return '/home'
  return `/home?aba=${aba}`
}

export function isHomeAbaId(valor: string | null | undefined): valor is HomeAbaId {
  return ABAS_HOME.some((aba) => aba.id === valor)
}

export function resolveHomeAba(abaParam: string | null): HomeAbaId {
  return isHomeAbaId(abaParam) ? abaParam : HOME_ABA_DEFAULT
}
