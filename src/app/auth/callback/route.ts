import { NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { COOKIE_ACESSO_CANAL_DENUNCIAS, valorCookieAcessoNoLogin } from '@/app/service/acessoCanalDenuncias'
import { privateHomePathForToken, tokenNeedsProfileSetup } from '@/app/service/auth'
import {
  OAUTH_NEXT_COOKIE_NAME,
  POST_AUTH_REDIRECT_COOKIE_NAME,
  finalizePostAuthRedirectPath,
  readPostAuthRedirectFromCookieHeader,
  sanitizePostLoginRedirect,
} from '@/app/service/postLoginRedirect'

const COOKIE_MAX_AGE_SEG = 60 * 60 * 24 * 7
const REDIRECT_COOKIE_MAX_AGE_SEC = 600

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const cookieStore = await cookies()
  let nextRaw: string | null = requestUrl.searchParams.get('next')
  if (!nextRaw?.trim()) {
    const oauthRaw = cookieStore.get(OAUTH_NEXT_COOKIE_NAME)?.value
    nextRaw =
      readPostAuthRedirectFromCookieHeader(oauthRaw) ??
      readPostAuthRedirectFromCookieHeader(cookieStore.get(POST_AUTH_REDIRECT_COOKIE_NAME)?.value)
  }
  const next = sanitizePostLoginRedirect(nextRaw)
  const cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }> = []
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const applySupabaseCookies = (
    response: NextResponse,
    options?: { keepPostAuthRedirect?: boolean },
  ) => {
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    if (!options?.keepPostAuthRedirect) {
      response.cookies.delete(POST_AUTH_REDIRECT_COOKIE_NAME)
    }
    for (const cookie of cookiesToSet) {
      response.cookies.set(cookie.name, cookie.value, cookie.options)
    }
    return response
  }

  const redirectToLoginWithError = () =>
    applySupabaseCookies(NextResponse.redirect(new URL('/login?erro=google_auth', requestUrl.origin)))

  if (code && supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookieList) {
          cookieList.forEach((cookie) => {
            cookiesToSet.push(cookie)
          })
        },
      },
    })
    const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      return redirectToLoginWithError()
    }

    const supabaseAccessToken = exchangeData.session?.access_token
    const supabaseUser = exchangeData.user

    if (!supabaseAccessToken || !supabaseUser?.email) {
      return redirectToLoginWithError()
    }

    const nome =
      supabaseUser.user_metadata?.full_name ??
      supabaseUser.user_metadata?.name ??
      supabaseUser.email.split('@')[0] ??
      'Usuario Google'

    const authResponse = await fetch(`${requestUrl.origin}/api/auth/google-login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accessToken: supabaseAccessToken,
        nome,
        email: supabaseUser.email,
      }),
      cache: 'no-store',
    })

    if (!authResponse.ok) {
      return redirectToLoginWithError()
    }

    const authPayload = await authResponse.json().catch(() => null) as
      | {
          data?: {
            accessToken?: string | null
            ativo?: boolean
            userId?: string
            perfis?: Record<string, unknown>[]
          }
          accessToken?: string | null
          ativo?: boolean
          userId?: string
          perfis?: Record<string, unknown>[]
        }
      | null
    const payload = authPayload?.data ?? authPayload
    const ativo = payload?.ativo
    const userId = payload?.userId
    const accessToken = payload?.accessToken
    const perfis = Array.isArray(payload?.perfis) ? payload.perfis : []

    if (ativo === false) {
      const loginUrl = new URL('/login', requestUrl.origin)
      loginUrl.searchParams.set('inativo', '1')
      loginUrl.searchParams.set('provider', 'google')
      if (next) {
        loginUrl.searchParams.set('next', next)
      }
      if (typeof userId === 'string' && userId.trim()) {
        loginUrl.searchParams.set('userId', userId.trim())
      }
      return applySupabaseCookies(NextResponse.redirect(loginUrl))
    }

    if (perfis.length > 0) {
      const loginUrl = new URL('/login', requestUrl.origin)
      loginUrl.searchParams.set('provider', 'google')
      loginUrl.searchParams.set('perfis', JSON.stringify(perfis))
      loginUrl.searchParams.set('googleAccessToken', supabaseAccessToken)
      loginUrl.searchParams.set('email', supabaseUser.email)
      if (next) {
        loginUrl.searchParams.set('next', next)
      }
      if (typeof userId === 'string' && userId.trim()) {
        loginUrl.searchParams.set('userId', userId.trim())
      }
      const loginResponse = applySupabaseCookies(NextResponse.redirect(loginUrl))
      loginResponse.cookies.set(COOKIE_ACESSO_CANAL_DENUNCIAS, '', {
        path: '/',
        maxAge: 0,
      })
      return loginResponse
    }

    if (!accessToken) {
      return redirectToLoginWithError()
    }

    const pendingDestination = next
    const needsSetup = tokenNeedsProfileSetup(accessToken)
    const redirectPath = needsSetup
      ? privateHomePathForToken(accessToken)
      : finalizePostAuthRedirectPath(pendingDestination)

    const response = NextResponse.redirect(new URL(redirectPath, requestUrl.origin))
    response.cookies.set('token', accessToken, {
      path: '/',
      maxAge: COOKIE_MAX_AGE_SEG,
      sameSite: 'lax',
    })
    response.cookies.set(COOKIE_ACESSO_CANAL_DENUNCIAS, valorCookieAcessoNoLogin(accessToken), {
      path: '/',
      maxAge: COOKIE_MAX_AGE_SEG,
      sameSite: 'lax',
    })
    const preservePostAuthRedirect = needsSetup && pendingDestination !== redirectPath
    if (preservePostAuthRedirect) {
      response.cookies.set(POST_AUTH_REDIRECT_COOKIE_NAME, pendingDestination, {
        path: '/',
        maxAge: REDIRECT_COOKIE_MAX_AGE_SEC,
        sameSite: 'lax',
      })
    }
    return applySupabaseCookies(response, { keepPostAuthRedirect: preservePostAuthRedirect })
  }

  return redirectToLoginWithError()
}
