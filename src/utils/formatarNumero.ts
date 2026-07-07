/** Exibe um valor como percentual inteiro (ex.: 42 → "42%"). Strings são repassadas. */
export function valorPercentual(valor: unknown): string {
  if (typeof valor === 'number') return `${Math.round(valor)}%`
  if (typeof valor === 'string') return valor
  return '—'
}

/** Exibe um número com 2 casas e vírgula decimal pt-BR (ex.: 3.5 → "3,50"). */
export function valorNumero(valor: unknown): string {
  if (typeof valor === 'number') return valor.toFixed(2).replace('.', ',')
  if (typeof valor === 'string') return valor
  return '—'
}

/** Converte um percentual (número ou string "42%"/"42,5") em número entre 0 e 100. */
export function percentualNumero(valor: unknown): number {
  if (typeof valor === 'number') return Math.max(0, Math.min(100, valor))
  if (typeof valor === 'string') {
    const parsed = Number(valor.replace('%', '').replace(',', '.').trim())
    if (!Number.isNaN(parsed)) return Math.max(0, Math.min(100, parsed))
  }
  return 0
}
