/** Destino quando `next`/`from` não é permitido (servidor não conhece a role). O proxy ajusta `USER` de `/home` para `/home/usuario`. */
const DEFAULT_POST_LOGIN = '/home'
export const OAUTH_NEXT_COOKIE_NAME = 'sentia_oauth_next'

function isAllowedInternalPath(pathWithQuery: string): boolean {
  if (!pathWithQuery.startsWith('/') || pathWithQuery.startsWith('//')) return false
  const pathname = pathWithQuery.split('?')[0] ?? ''
  return (
    pathname.startsWith('/home') ||
    pathname.startsWith('/questionnaire') ||
    pathname.startsWith('/questionario') ||
    pathname.startsWith('/relatorio') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/support')
  )
}

/** Valida `?from=` da URL atual (client). */
export function safePostLoginPathFromSearch(search: string): string | null {
  const from = new URLSearchParams(search).get('from')
  if (!from?.trim()) return null
  const trimmed = from.trim()
  return isAllowedInternalPath(trimmed) ? trimmed : null
}

/** Valida `next` após OAuth (server + client). Evita open redirect. */
export function sanitizePostLoginRedirect(raw: string | null | undefined): string {
  if (!raw?.trim()) return DEFAULT_POST_LOGIN
  const trimmed = raw.trim()
  return isAllowedInternalPath(trimmed) ? trimmed : DEFAULT_POST_LOGIN
}
