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

/** Valida destino pós-login na URL atual (client): `from` (proxy) ou `next` (OAuth). */
export function safePostLoginPathFromSearch(search: string): string | null {
  const params = new URLSearchParams(search)
  for (const key of ['from', 'next'] as const) {
    const raw = params.get(key)
    if (!raw?.trim()) continue
    const trimmed = raw.trim()
    if (isAllowedInternalPath(trimmed)) return trimmed
  }
  return null
}

/** Valida `next` após OAuth (server + client). Evita open redirect. */
export function sanitizePostLoginRedirect(raw: string | null | undefined): string {
  if (!raw?.trim()) return DEFAULT_POST_LOGIN
  const trimmed = raw.trim()
  return isAllowedInternalPath(trimmed) ? trimmed : DEFAULT_POST_LOGIN
}
