import { APP_CHECKBOX_GREEN } from '@/app/components/ui/appCheckbox'

/**
 * Cores da barra de cobertura (Documentos Trabalhistas):
 * ≤39% vermelho · ≤60% laranja · acima verde.
 */
export function corBarraCobertura(percentual: number): string {
  if (percentual <= 39) return '#E21571'
  if (percentual <= 60) return '#EA580C'
  return APP_CHECKBOX_GREEN
}
