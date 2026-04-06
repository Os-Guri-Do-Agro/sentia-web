import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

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

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/home/:path*',
    '/questionnaire/:path*',
    '/questionario/:path*',
    '/relatorio/:path*',
    '/settings',
    '/settings/:path*',
    '/support',
    '/support/:path*',
  ],
}
