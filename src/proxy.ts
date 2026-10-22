import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
  ADMIN_HOME_PATH,
  FORBIDDEN_PATH,
  USER_DEFAULT_PATH,
  isAdminRoute,
  isUserHomeRoute,
} from '@/app/service/auth'

const LOGIN_PATH = '/login'

function decodeJwtPayloadJson(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  const binary = atob(padded + '='.repeat(padLen))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

function isUsableSessionToken(token: string | undefined): boolean {
  if (!token?.trim()) return false
  try {
    const parts = token.split('.')
    if (parts.length < 2) return false
    const json = decodeJwtPayloadJson(parts[1]!)
    const payload = JSON.parse(json) as { exp?: unknown }
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000 > Date.now()
    }
    return true
  } catch {
    return false
  }
}

function parseTokenRole(token: string | undefined): string | null {
  if (!token?.trim()) return null
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const json = decodeJwtPayloadJson(parts[1]!)
    const payload = JSON.parse(json) as { role?: unknown }
    return typeof payload.role === 'string' ? payload.role.trim().toLowerCase() : null
  } catch {
    return null
  }
}

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value

  if (!isUsableSessionToken(token)) {
    const loginUrl = new URL(LOGIN_PATH, request.url)
    loginUrl.searchParams.set('from', request.nextUrl.pathname + request.nextUrl.search)
    const res = NextResponse.redirect(loginUrl)
    res.cookies.set('token', '', {
      path: '/',
      maxAge: 0,
      sameSite: 'lax',
    })
    return res
  }

  const pathname = request.nextUrl.pathname
  const tokenRole = parseTokenRole(token)
  if (pathname === ADMIN_HOME_PATH && tokenRole !== 'admin') {
    return NextResponse.redirect(new URL(USER_DEFAULT_PATH, request.url))
  }
  if (isUserHomeRoute(pathname) && tokenRole === 'admin') {
    return NextResponse.redirect(new URL(ADMIN_HOME_PATH, request.url))
  }
  const isAdminPath = isAdminRoute(pathname)
  if (isAdminPath && tokenRole !== 'admin') {
    return NextResponse.redirect(new URL(FORBIDDEN_PATH, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/home/:path*',
    '/questionnaire/:path*',
    '/forbidden',
    '/questionario/:path*',
    '/relatorio/:path*',
    '/relatorios',
    '/relatorios/:path*',
    '/compliance',
    '/compliance/:path*',
    '/guias-produto',
    '/guias-produto/:path*',
    '/settings',
    '/settings/:path*',
    '/docs-externos',
    '/docs-externos/:path*',
    '/atualizacoes-trabalhistas',
    '/atualizacoes-trabalhistas/:path*',
    '/support',
    '/support/:path*',
  ],
}
