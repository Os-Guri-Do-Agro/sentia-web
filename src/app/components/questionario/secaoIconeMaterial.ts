export type MaterialIconStyleId = 'filled' | 'outlined' | 'rounded' | 'two_tone' | 'sharp'

export const MATERIAL_ICON_STYLES: {
  id: MaterialIconStyleId
  label: string
  className: string
}[] = [
  { id: 'filled', label: 'Preenchido', className: 'material-icons' },
  { id: 'outlined', label: 'Contorno', className: 'material-icons-outlined' },
  { id: 'rounded', label: 'Arredondado', className: 'material-icons-round' },
  { id: 'two_tone', label: 'Dois tons', className: 'material-icons-two-tone' },
  { id: 'sharp', label: 'Sharp', className: 'material-icons-sharp' },
]

export function parseReferenciaIconeMaterial(
  icone: string | null | undefined,
): { style: MaterialIconStyleId; glyphName: string } | null {
  if (!icone?.trim()) return null
  const t = icone.trim()
  if (t.includes('<') || t.includes('>')) return null
  const prefixed = /^(filled|outlined|rounded|two_tone|sharp):([a-z0-9_]+)$/i.exec(t)
  if (prefixed) {
    const style = prefixed[1].toLowerCase() as MaterialIconStyleId
    const glyphName = prefixed[2]
    if (glyphName.length >= 64) return null
    if (!MATERIAL_ICON_STYLES.some((s) => s.id === style)) return null
    return { style, glyphName }
  }
  if (/^[a-z0-9_]+$/i.test(t) && t.length < 64) {
    return { style: 'filled', glyphName: t }
  }
  return null
}

export function materialIconClassName(style: MaterialIconStyleId): string {
  return MATERIAL_ICON_STYLES.find((s) => s.id === style)?.className ?? 'material-icons'
}

/** Serializa nome + estilo para o campo `icone` (preenchido = só o nome, retrocompatível). */
export function formatReferenciaIconeMaterial(
  style: MaterialIconStyleId,
  glyphName: string,
): string {
  const g = glyphName.trim()
  if (!g) return ''
  if (style === 'filled') return g
  return `${style}:${g}`
}
