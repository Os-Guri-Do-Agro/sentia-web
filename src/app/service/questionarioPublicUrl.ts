export function buildQuestionarioPublicUrl(urlPersonalizada: string): string {
  const slug = urlPersonalizada.trim()
  if (typeof window === 'undefined' || !slug) return ''
  const base = window.location.origin.replace(/\/$/, '')
  return `${base}/questionario/${slug}`
}
