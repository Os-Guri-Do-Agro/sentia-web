export type JwtUserClaims = {
  email: string | null
  name: string | null
  googleLogin: boolean
  needsInsertPassword: boolean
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

/** Lê claims do JWT (ex.: `user.nome`, `user.email`) para exibição (não valida assinatura). */
export function getUserClaimsFromToken(token: string | undefined | null): JwtUserClaims {
  if (!token?.trim()) {
    return {
      email: null,
      name: null,
      googleLogin: false,
      needsInsertPassword: false,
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
      }
    }
    const json = decodePayloadSegment(b64)
    const payload = JSON.parse(json) as Record<string, unknown>
    const user = nestedUser(payload)

    const email = (typeof user?.email === 'string' && user.email.trim()) || null

    const name = (typeof user?.nome === 'string' && user.nome.trim()) || null

    const googleLogin = payload.googleLogin === true
    const needsInsertPassword = payload.needsInsertPassword === true

    const resolvedName = name || null

    return {
      email,
      name: resolvedName,
      googleLogin,
      needsInsertPassword,
    }
  } catch {
    return {
      email: null,
      name: null,
      googleLogin: false,
      needsInsertPassword: false,
    }
  }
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
