
export type RelatorioAbaId = 'laudo' | 'planos' | 'insights'

export function questionarioIdFromRelatorioPath(pathname: string | null): string | null {
  if (!pathname) return null
  const match = /^\/relatorio\/([^/]+)/.exec(pathname)
  const segment = match?.[1]
  if (!segment) return null
  return segment
}

export function relatorioAbaHref(questionarioId: string, aba: RelatorioAbaId): string {
  const base = `/relatorio/${encodeURIComponent(questionarioId)}`
  if (aba === 'laudo') return base
  if (aba === 'planos') return `${base}/planos`
  return `${base}/insights`
}

export function relatorioAbaAtivaFromPath(pathname: string | null): RelatorioAbaId {
  if (!pathname) return 'laudo'
  if (pathname.includes('/planos')) return 'planos'
  if (pathname.includes('/insights')) return 'insights'
  return 'laudo'
}
