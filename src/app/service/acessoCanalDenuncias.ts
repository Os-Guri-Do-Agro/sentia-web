import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'

export const COOKIE_ACESSO_CANAL_DENUNCIAS = 'acessoCanalDenuncias'

function flagVerdadeira(value: unknown): boolean {
  return value === true || value === 1 || value === 'true' || value === 'True'
}

function flagExplicita(value: unknown): boolean | null {
  if (flagVerdadeira(value)) return true
  if (value === false || value === 0 || value === 'false' || value === 'False') return false
  return null
}

/** Menu e rotas do painel: claim do JWT, senão o cookie gravado ao escolher o perfil. */
export function podeAcessarCanalDenuncias(
  token: string | null | undefined,
  cookie: string | null | undefined,
): boolean {
  const claim = getUserClaimsFromToken(token).acessoCanalDenuncias
  if (claim != null) return claim
  return cookie === '1'
}

/**
 * Valor do cookie no login.
 * Perfil selecionado tem prioridade quando a claim ainda não veio no token.
 * Sem informação, fica desligado para não herdar o acesso de outra sessão.
 */
export function valorCookieAcessoNoLogin(
  token: string,
  perfil?: Record<string, unknown> | null,
): '1' | '0' {
  if (perfil && 'acessoCanalDenuncias' in perfil) {
    return flagExplicita(perfil.acessoCanalDenuncias) ? '1' : '0'
  }
  const claim = getUserClaimsFromToken(token).acessoCanalDenuncias
  if (claim != null) return claim ? '1' : '0'
  return '0'
}
