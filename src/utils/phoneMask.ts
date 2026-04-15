export function maskCelularBR(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (!d) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`
}

/** Brasil: +55 (DD) número — aceita digitar com ou sem o 55 inicial. */
export function maskCelularBR55(value: string) {
  const digits = value.replace(/\D/g, '')
  if (!digits) return ''
  const national = digits.startsWith('55') ? digits.slice(2, 13) : digits.slice(0, 11)
  const inner = maskCelularBR(national)
  return inner ? `+55 ${inner}` : '+55'
}
