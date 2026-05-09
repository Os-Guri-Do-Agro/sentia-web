/** Formato brasileiro: 00000-000 (8 dígitos). */
export function maskCepBR(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 8)
  if (!d) return ''
  if (d.length <= 5) return d
  return `${d.slice(0, 5)}-${d.slice(5)}`
}
