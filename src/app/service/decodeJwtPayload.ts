export type JwtUserClaims = {
  /** Id do usuário (API / JWT: userId, user.id ou sub). */
  userId: string | null
  email: string | null
  name: string | null
  googleLogin: boolean
  needsInsertPassword: boolean
  role: 'ADMIN' | 'USER' | null
  /** Presente no JWT após select-perfil (escopo empresa). */
  empresaId: string | null
  /** Presente no JWT após select-perfil (escopo centro de custo). */
  centroCustoId: string | null
  /** `null` quando o token não traz a claim. */
  acessoCanalDenuncias: boolean | null
}

const EMPTY_CLAIMS: JwtUserClaims = {
  userId: null,
  email: null,
  name: null,
  googleLogin: false,
  needsInsertPassword: false,
  role: null,
  empresaId: null,
  centroCustoId: null,
  acessoCanalDenuncias: null,
}

function nestedUser(payload: Record<string, unknown>): Record<string, unknown> | null {
  const u = payload.user
  if (u && typeof u === 'object' && !Array.isArray(u)) return u as Record<string, unknown>
  return null
}

function decodePayloadSegment(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  const binary = atob(padded + '='.repeat(padLen))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

function normalizeRole(rawRole: unknown): 'ADMIN' | 'USER' | null {
  if (typeof rawRole !== 'string') return null
  const role = rawRole.trim().toLowerCase()
  if (role === 'admin') return 'ADMIN'
  if (role === 'user') return 'USER'
  return null
}

function readTruthyClaim(
  payload: Record<string, unknown>,
  user: Record<string, unknown> | null,
  ...keys: string[]
): boolean {
  for (const source of [payload, user]) {
    if (!source) continue
    for (const key of keys) {
      const value = source[key]
      if (value === true || value === 1 || value === 'true' || value === 'True') {
        return true
      }
    }
  }
  return false
}

function readStringClaim(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function readOptionalBooleanClaim(
  payload: Record<string, unknown>,
  user: Record<string, unknown> | null,
  ...keys: string[]
): boolean | null {
  for (const source of [payload, user]) {
    if (!source) continue
    for (const key of keys) {
      if (!Object.prototype.hasOwnProperty.call(source, key)) continue
      const value = source[key]
      if (value === true || value === 1 || value === 'true' || value === 'True') return true
      if (value === false || value === 0 || value === 'false' || value === 'False') return false
    }
  }
  return null
}

export function getUserClaimsFromToken(token: string | undefined | null): JwtUserClaims {
  if (!token?.trim()) return EMPTY_CLAIMS
  try {
    const [, b64] = token.split('.')
    if (!b64) return EMPTY_CLAIMS
    const json = decodePayloadSegment(b64)
    const payload = JSON.parse(json) as Record<string, unknown>
    const user = nestedUser(payload)

    const userId =
      readStringClaim(payload.userId) ||
      readStringClaim(user?.id) ||
      readStringClaim(user?.userId) ||
      readStringClaim(payload.sub) ||
      null
    const email = (typeof user?.email === 'string' && user.email.trim()) || null
    const name = (typeof user?.nome === 'string' && user.nome.trim()) || null
    const googleLogin = readTruthyClaim(payload, user, 'googleLogin', 'GoogleLogin')
    const needsInsertPassword = readTruthyClaim(
      payload,
      user,
      'needsInsertPassword',
      'NeedsInsertPassword',
      'needs_insert_password',
    )
    const role = normalizeRole(payload.role)
    const empresaId = readStringClaim(payload.empresaId)
    const centroCustoId = readStringClaim(payload.centroCustoId)
    const acessoCanalDenuncias = readOptionalBooleanClaim(
      payload,
      user,
      'acessoCanalDenuncias',
      'AcessoCanalDenuncias',
    )

    return {
      userId,
      email,
      name: name || null,
      googleLogin,
      needsInsertPassword,
      role,
      empresaId,
      centroCustoId,
      acessoCanalDenuncias,
    }
  } catch {
    return EMPTY_CLAIMS
  }
}

export function getRoleFromToken(token: string | undefined | null): 'ADMIN' | 'USER' | null {
  return getUserClaimsFromToken(token).role
}

export function isAdminFromToken(token: string | undefined | null): boolean {
  return getRoleFromToken(token) === 'ADMIN'
}

export function initialsFromName(name: string | null): string {
  const primary = (name || '?').trim()
  const parts = primary.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    const a = parts[0]![0]
    const b = parts[parts.length - 1]![0]
    return `${a}${b}`.toUpperCase()
  }
  return primary.slice(0, 2).toUpperCase() || '?'
}
