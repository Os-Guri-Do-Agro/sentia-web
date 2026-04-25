export function buildQuestionarioPublicUrl(urlPersonalizada: string): string {
  if (typeof window === 'undefined') return ''

  let slug = urlPersonalizada.trim().replace(/^\/+/, '')
  if (slug.toLowerCase().startsWith('questionario/')) {
    slug = slug.slice('questionario/'.length).replace(/^\/+/, '')
  }
  if (!slug) return ''

  const host = window.location.origin.replace(/\/$/, '')
  return `${host}/questionario/${slug}`
}
