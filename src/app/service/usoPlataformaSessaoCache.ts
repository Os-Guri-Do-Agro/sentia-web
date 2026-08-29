import type { UsoPlataformaFeatureFront } from '@/types/api/uso-plataforma'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'

const STORAGE_KEY_PREFIX = 'sentia:uso-plataforma:'

function decodePayloadSegment(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  const binary = atob(padded + '='.repeat(padLen))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

function readJwtTimestamps(token: string): { iat: number | null; exp: number | null } {
  try {
    const [, b64] = token.split('.')
    if (!b64) return { iat: null, exp: null }
    const payload = JSON.parse(decodePayloadSegment(b64)) as Record<string, unknown>
    const iat = typeof payload.iat === 'number' ? payload.iat : null
    const exp = typeof payload.exp === 'number' ? payload.exp : null
    return { iat, exp }
  } catch {
    return { iat: null, exp: null }
  }
}

function tokenExpirado(token: string): boolean {
  const { exp } = readJwtTimestamps(token)
  if (exp == null) return false
  return Date.now() >= exp * 1000
}

/** Identificador da emissão do JWT — muda após novo login/select-perfil. */
function idSessaoJwt(token: string): string | null {
  const { iat, exp } = readJwtTimestamps(token)
  if (iat != null && exp != null) return `${iat}.${exp}`
  const assinatura = token.split('.')[2]
  return assinatura ? assinatura.slice(0, 16) : null
}

export function readCookieToken(): string | null {
  if (typeof document === 'undefined') return null
  const prefix = 'token='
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

/** Limpa o cache de navegação (logout, 401, token expirado). CTAs não usam este cache. */
export function limparRegistroUsoPlataformaSessao(): void {
  if (typeof sessionStorage === 'undefined') return
  try {
    const keys: string[] = []
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)
      if (key?.startsWith(STORAGE_KEY_PREFIX)) keys.push(key)
    }
    keys.forEach((key) => sessionStorage.removeItem(key))
  } catch {
    // ignore
  }
}

export function chaveSessaoUsoPlataforma(): string | null {
  const token = readCookieToken()
  if (!token?.trim()) return null

  if (tokenExpirado(token)) {
    limparRegistroUsoPlataformaSessao()
    return null
  }

  const claims = getUserClaimsFromToken(token)
  const escopo = claims.centroCustoId?.trim() || claims.empresaId?.trim()
  const email = claims.email?.trim()
  const sessaoJwt = idSessaoJwt(token)
  if (!escopo || !email || !sessaoJwt) return null

  return `${STORAGE_KEY_PREFIX}${escopo}:${email}:${sessaoJwt}`
}

function featuresRegistradasNaSessao(chave: string): Set<string> {
  if (typeof sessionStorage === 'undefined') return new Set()
  try {
    const raw = sessionStorage.getItem(chave)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((item): item is string => typeof item === 'string'))
  } catch {
    return new Set()
  }
}

export function jaRegistradoUsoPlataformaNaSessao(feature: UsoPlataformaFeatureFront): boolean {
  const chave = chaveSessaoUsoPlataforma()
  if (!chave) return false
  return featuresRegistradasNaSessao(chave).has(feature)
}

export function marcarUsoPlataformaNaSessao(feature: UsoPlataformaFeatureFront): void {
  const chave = chaveSessaoUsoPlataforma()
  if (!chave || typeof sessionStorage === 'undefined') return
  try {
    const registradas = featuresRegistradasNaSessao(chave)
    registradas.add(feature)
    sessionStorage.setItem(chave, JSON.stringify([...registradas]))
  } catch {
    // sessionStorage indisponível
  }
}
