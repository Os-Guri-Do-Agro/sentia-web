import { getRoleFromToken, getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'

export const ADMIN_ONLY_PATH_PREFIXES = [
  '/questionnaire',
  '/relatorio',
  '/relatorios',
  '/compliance',
  '/docs-externos',
  '/guias-produto',
  '/treinamentos',
  '/denuncias',
  '/atualizacoes-trabalhistas',
] as const
export const ADMIN_HOME_PATH = '/home'
export const USER_HOME_PATH = '/home/usuario'
export const USER_DEFAULT_PATH = USER_HOME_PATH
export const FORBIDDEN_PATH = '/forbidden'

export function isAdminRoute(pathname: string): boolean {
  return ADMIN_ONLY_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function isAdminToken(token: string | undefined | null): boolean {
  return getRoleFromToken(token) === 'ADMIN'
}

export function privateHomePathForToken(token: string | undefined | null): string {
  return isAdminToken(token) ? ADMIN_HOME_PATH : USER_HOME_PATH
}

export function isUserHomeRoute(pathname: string): boolean {
  return pathname === USER_HOME_PATH || pathname.startsWith(`${USER_HOME_PATH}/`)
}

export function tokenNeedsProfileSetup(token: string | undefined | null): boolean {
  if (!token?.trim()) return false
  const claims = getUserClaimsFromToken(token)
  return claims.needsInsertPassword || !claims.name
}
