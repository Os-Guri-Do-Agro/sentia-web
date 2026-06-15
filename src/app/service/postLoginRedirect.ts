import { privateHomePathForToken, tokenNeedsProfileSetup } from '@/app/service/auth'

/** Destino quando `next`/`from` não é permitido (servidor não conhece a role). O proxy ajusta `USER` de `/home` para `/home/usuario`. */
const DEFAULT_POST_LOGIN = '/home'
export const OAUTH_NEXT_COOKIE_NAME = 'sentia_oauth_next'
export const POST_AUTH_REDIRECT_COOKIE_NAME = 'sentia_post_auth_redirect'
const REDIRECT_COOKIE_MAX_AGE_SEC = 600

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

function sanitizeAllowedPath(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null
  const trimmed = raw.trim()
  return isAllowedInternalPath(trimmed) ? trimmed : null
}

/** Valida destino pós-login na URL atual (client): `from` (proxy) ou `next` (OAuth). */
export function safePostLoginPathFromSearch(search: string): string | null {
  const params = new URLSearchParams(search)
  for (const key of ['from', 'next'] as const) {
    const dest = sanitizeAllowedPath(params.get(key))
    if (dest) return dest
  }
  return null
}

/** Valida `next` após OAuth (server + client). Evita open redirect. */
export function sanitizePostLoginRedirect(raw: string | null | undefined): string {
  return sanitizeAllowedPath(raw) ?? DEFAULT_POST_LOGIN
}

function readCookieValueFromDocument(name: string): string | null {
  if (typeof document === 'undefined') return null
  const prefix = `${name}=`
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim()
    if (!trimmed.startsWith(prefix)) continue
    const raw = trimmed.slice(prefix.length)
    if (!raw) return null
    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  }
  return null
}

export function readPostAuthRedirectClient(): string | null {
  return sanitizeAllowedPath(readCookieValueFromDocument(POST_AUTH_REDIRECT_COOKIE_NAME))
}

export function persistPostAuthRedirectClient(path: string): void {
  if (typeof document === 'undefined') return
  const dest = sanitizeAllowedPath(path)
  if (!dest) return
  document.cookie = `${POST_AUTH_REDIRECT_COOKIE_NAME}=${encodeURIComponent(dest)}; Path=/; Max-Age=${REDIRECT_COOKIE_MAX_AGE_SEC}; SameSite=Lax`
}

export function clearPostAuthRedirectClient(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${POST_AUTH_REDIRECT_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`
}

/** Grava `from`/`next` da URL no cookie persistente (sobrevive login → cadastro). */
export function syncPostAuthRedirectFromSearch(search: string): void {
  const dest = safePostLoginPathFromSearch(search)
  if (dest) persistPostAuthRedirectClient(dest)
}

/** URL (`from`/`next`) + cookie de destino pós-autenticação. */
export function resolvePostAuthDestination(search?: string): string | null {
  if (search != null) {
    const fromSearch = safePostLoginPathFromSearch(search)
    if (fromSearch) return fromSearch
  }
  return readPostAuthRedirectClient()
}

export function hrefWithPostAuthRedirect(path: string, search?: string): string {
  const dest = resolvePostAuthDestination(search ?? '')
  if (!dest) return path
  const joiner = path.includes('?') ? '&' : '?'
  return `${path}${joiner}from=${encodeURIComponent(dest)}`
}

export function choosePostAuthNavigation(
  accessToken: string,
  search?: string,
): { path: string; clearRedirectCookie: boolean } {
  const dest = resolvePostAuthDestination(search)
  const home = privateHomePathForToken(accessToken)
  if (dest && !tokenNeedsProfileSetup(accessToken)) {
    return { path: finalizePostAuthRedirectPath(dest), clearRedirectCookie: true }
  }
  return { path: home, clearRedirectCookie: false }
}

/** Antes do OAuth Google: persiste destino na URL/cookie e espelha no cookie do callback. */
export function prepareOAuthRedirectFromBrowser(): void {
  if (typeof document === 'undefined') return
  const dest = resolvePostAuthDestination(window.location.search)
  if (dest) {
    persistPostAuthRedirectClient(dest)
    document.cookie = `${OAUTH_NEXT_COOKIE_NAME}=${encodeURIComponent(dest)}; Path=/; Max-Age=${REDIRECT_COOKIE_MAX_AGE_SEC}; SameSite=Lax`
    return
  }
  document.cookie = `${OAUTH_NEXT_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`
}

export function readPostAuthRedirectFromCookieHeader(raw: string | undefined): string | null {
  if (!raw?.trim()) return null
  try {
    return sanitizeAllowedPath(decodeURIComponent(raw.trim()))
  } catch {
    return sanitizeAllowedPath(raw.trim())
  }
}

function isQuestionarioRespondPath(pathWithQuery: string): boolean {
  const pathname = pathWithQuery.split('?')[0] ?? ''
  return /^\/questionario\/[^/]+$/.test(pathname)
}

/** Após cadastro/login, garante que a landing do questionário apareça antes do formulário. */
export function withFreshQuestionarioIntro(path: string): string {
  if (!isQuestionarioRespondPath(path)) return path
  const url = new URL(path, 'http://local.invalid')
  url.searchParams.set('intro', '1')
  return `${url.pathname}${url.search}`
}

export function finalizePostAuthRedirectPath(path: string): string {
  return withFreshQuestionarioIntro(path)
}
