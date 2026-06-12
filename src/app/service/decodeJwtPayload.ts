export type JwtUserClaims = {
  email: string | null
  name: string | null
  googleLogin: boolean
  needsInsertPassword: boolean
  role: 'ADMIN' | 'USER' | null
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

export function getUserClaimsFromToken(token: string | undefined | null): JwtUserClaims {
  if (!token?.trim()) {
    return {
      email: null,
      name: null,
      googleLogin: false,
      needsInsertPassword: false,
      role: null,
    }
  }
  try {
    const [, b64] = token.split('.')
    if (!b64) {
      return {
        email: null,
        name: null,
        googleLogin: false,
        needsInsertPassword: false,
        role: null,
      }
    }
    const json = decodePayloadSegment(b64)
    const payload = JSON.parse(json) as Record<string, unknown>
    const user = nestedUser(payload)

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

    const resolvedName = name || null

    return {
      email,
      name: resolvedName,
      googleLogin,
      needsInsertPassword,
      role,
    }
  } catch {
    return {
      email: null,
      name: null,
      googleLogin: false,
      needsInsertPassword: false,
      role: null,
    }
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
