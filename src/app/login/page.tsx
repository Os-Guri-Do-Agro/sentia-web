'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { useCookies } from 'react-cookie'
import { Label, ListBox, Select, toast } from '@heroui/react'
import type { Key } from '@heroui/react'
import { COOKIE_ACESSO_CANAL_DENUNCIAS, valorCookieAcessoNoLogin } from '@/app/service/acessoCanalDenuncias'
import { colors } from '@/app/colors'
import { SocialAuthButtons } from '@/app/components/auth/socialAuthButtons'
import { nextClient } from '@/app/service/nextClient'
import { choosePostAuthNavigation, clearPostAuthRedirectClient, hrefWithPostAuthRedirect, prepareOAuthRedirectFromBrowser, syncPostAuthRedirectFromSearch } from '@/app/service/postLoginRedirect'
import { supabase } from '@/app/service/supabaseClient'
import Button from '../components/ui/appButton'

const inputBorder = '#9ec5e8'
const COOKIE_MAX_AGE_SEG = 60 * 60 * 24 * 7

type LoginApiResponse = {
  success?: boolean
  data?: {
    accessToken?: string | null
    perfis?: Record<string, unknown>[]
    ativo?: boolean
    userId?: string
  }
  accessToken?: string | null
  perfis?: Record<string, unknown>[]
  ativo?: boolean
  userId?: string
}

function navigateAfterAuth(
  accessToken: string,
  router: ReturnType<typeof useRouter>,
  startRedirect: (text?: string) => void,
) {
  const { path, clearRedirectCookie } = choosePostAuthNavigation(
    accessToken,
    window.location.search,
  )
  if (clearRedirectCookie) clearPostAuthRedirectClient()
  startRedirect('Entrando na sua conta...')
  router.push(path)
}

function bodyLoginComPerfil(
  item: Record<string, unknown>,
  email: string,
  senha: string,
): Record<string, string> | null {
  const e = email.trim()
  if (!e || !senha) return null
  const body: Record<string, string> = { email: e, senha }

  const empresaId = typeof item.empresaId === 'string' ? item.empresaId.trim() : ''

  const centroCustoId = typeof item.centroCustoId === 'string' ? item.centroCustoId.trim() : ''

  if (empresaId) body.empresaId = empresaId

  else if (centroCustoId) body.centroCustoId = centroCustoId

  return body
}

function bodyGoogleLoginComPerfil(
  item: Record<string, unknown>,
  email: string,
  googleAccessToken: string,
): Record<string, string> | null {
  const trimmedEmail = email.trim()
  const token = googleAccessToken.trim()
  if (!trimmedEmail || !token) return null
  const body: Record<string, string> = { email: trimmedEmail, googleAccessToken: token }

  const empresaId = typeof item.empresaId === 'string' ? item.empresaId.trim() : ''
  const centroCustoId = typeof item.centroCustoId === 'string' ? item.centroCustoId.trim() : ''

  if (empresaId) body.empresaId = empresaId
  else if (centroCustoId) body.centroCustoId = centroCustoId

  return body
}

export default function LoginPage() {
  const router = useRouter()
  const [, setCookie] = useCookies(['token', COOKIE_ACESSO_CANAL_DENUNCIAS])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [forgotLoading, setForgotLoading] = useState(false)
  const [perfis, setPerfis] = useState<Record<string, unknown>[]>([])
  const [perfilKey, setPerfilKey] = useState<Key | null>(null)
  const [perfilProvider, setPerfilProvider] = useState<'google' | null>(null)
  const [googlePerfilAccessToken, setGooglePerfilAccessToken] = useState<string | null>(null)
  const [inactiveUserId, setInactiveUserId] = useState<string | null>(null)
  const [inactiveProvider, setInactiveProvider] = useState<'google' | null>(null)
  const [showInactiveModal, setShowInactiveModal] = useState(false)
  const [reactivating, setReactivating] = useState(false)
  const [redirecting, setRedirecting] = useState(false)
  const [redirectingText, setRedirectingText] = useState('Redirecionando...')

  const normalizeAuthResponse = (res: LoginApiResponse) => {
    const payload = res.data ?? res
    return {
      accessToken: payload.accessToken ?? null,
      perfis: Array.isArray(payload?.perfis) ? payload.perfis : [],
      ativo: payload.ativo ?? undefined,
      userId: payload.userId ?? null,
    }
  }

  const openInactiveModal = (userId: string | null, provider: 'google' | null = null) => {
    setInactiveUserId(userId)
    setInactiveProvider(provider)
    setShowInactiveModal(true)
  }

  const startRedirect = (text = 'Redirecionando...') => {
    setRedirectingText(text)
    setRedirecting(true)
  }

  const hasExactlyOneAuthMethod = (
    senha: string | null | undefined,
    googleAccessToken: string | null | undefined,
  ) => {
    const hasSenha = Boolean(senha?.trim())
    const hasGoogleToken = Boolean(googleAccessToken?.trim())
    return Number(hasSenha) + Number(hasGoogleToken) === 1
  }

  async function restartGoogleLogin() {
    prepareOAuthRedirectFromBrowser()

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        skipBrowserRedirect: true,
      },
    })

    if (error || !data?.url) {
      throw new Error(error?.message || 'Falha ao iniciar login com Google.')
    }

    startRedirect('Reativando conta...')
    window.location.assign(data.url)
  }

  async function runLoginWithCredentials(options?: {
    showOverlay?: boolean
    overlayText?: string
  }) {
    const shouldShowOverlay = options?.showOverlay === true
    if (shouldShowOverlay) {
      setRedirectingText(options?.overlayText ?? 'Carregando...')
      setRedirecting(true)
    }

    let keepOverlayVisible = false
    try {
      const res = await nextClient<LoginApiResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), senha: password }),
      })

      const { accessToken, perfis: perfisResposta, ativo, userId } = normalizeAuthResponse(res)

      if (ativo === false) {
        openInactiveModal(userId)
        return
      }

      if (accessToken) {
        if (!res.success || !accessToken) {
          toast.danger('Login não retornou um token válido.')
          return
        }

        setCookie('token', accessToken, {
          path: '/',
          maxAge: COOKIE_MAX_AGE_SEG,
          sameSite: 'lax',
        })
        setCookie(COOKIE_ACESSO_CANAL_DENUNCIAS, valorCookieAcessoNoLogin(accessToken), {
          path: '/',
          maxAge: COOKIE_MAX_AGE_SEG,
          sameSite: 'lax',
        })

        startRedirect('Entrando na sua conta...')
        keepOverlayVisible = true
        navigateAfterAuth(accessToken, router, startRedirect)
        return
      }

      if (perfisResposta.length > 0) {
        setPerfis(perfisResposta)
        setPerfilProvider(null)
        setGooglePerfilAccessToken(null)
        return
      }

      toast.danger('Erro no login. Contate o suporte.')
    } finally {
      if (shouldShowOverlay && !keepOverlayVisible) {
        setRedirecting(false)
      }
    }
  }

  useEffect(() => {
    syncPostAuthRedirectFromSearch(window.location.search)
  }, [])

  useEffect(() => {
    setPerfilKey(null)
  }, [perfis])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const provider = params.get('provider') === 'google' ? 'google' : null
    const accountInactive = params.get('inativo') === '1'
    if (accountInactive) {
      const userId = params.get('userId')
      openInactiveModal(userId && userId.trim() ? userId.trim() : null, provider)
    }

    if (provider === 'google') {
      const emailParam = params.get('email')
      if (emailParam?.trim()) {
        setEmail(emailParam.trim())
      }

      const googleAccessToken = params.get('googleAccessToken')
      if (googleAccessToken?.trim()) {
        setGooglePerfilAccessToken(googleAccessToken.trim())
      }

      const perfisParam = params.get('perfis')
      if (perfisParam?.trim()) {
        try {
          const parsed = JSON.parse(perfisParam) as unknown
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPerfis(parsed as Record<string, unknown>[])
            setPerfilProvider('google')
          }
        } catch {
          toast.danger('Falha ao carregar perfis do login Google.')
        }
      }
    }
  }, [])

  function handlePerfilSelectionChange(key: Key | null) {
    setPerfilKey(key)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      if (perfis.length > 0) {
        const item =
          perfilKey != null && perfilKey !== ''
            ? perfis.find((_, i) => String(i) === String(perfilKey))
            : undefined

        if (!item) {
          toast.danger('Selecione um perfil.')
          return
        }

        const isGooglePerfilFlow = perfilProvider === 'google'
        const googleToken = googlePerfilAccessToken ?? ''
        const body = isGooglePerfilFlow
          ? bodyGoogleLoginComPerfil(item, email, googleToken)
          : bodyLoginComPerfil(item, email, password)

        if (!body) {
          toast.danger(
            isGooglePerfilFlow
              ? 'Sessão do Google inválida. Tente entrar novamente com Google.'
              : 'Preencha email e senha.',
          )
          return
        }
        if (
          !hasExactlyOneAuthMethod(
            isGooglePerfilFlow ? null : password,
            isGooglePerfilFlow ? googleToken : null,
          )
        ) {
          toast.danger('Informe apenas um método de autenticação.')
          return
        }

        const res = await nextClient<LoginApiResponse>('/api/auth/select-perfil', {
          method: 'POST',
          body: JSON.stringify(body),
        })

        const { accessToken, ativo, userId } = normalizeAuthResponse(res)

        if (ativo === false) {
          openInactiveModal(userId, isGooglePerfilFlow ? 'google' : null)
          return
        }

        if (!res.success || !accessToken) {
          toast.danger('Login não retornou um token válido.')
          return
        }

        setCookie('token', accessToken, {
          path: '/',
          maxAge: COOKIE_MAX_AGE_SEG,
          sameSite: 'lax',
        })
        setCookie(COOKIE_ACESSO_CANAL_DENUNCIAS, valorCookieAcessoNoLogin(accessToken, item), {
          path: '/',
          maxAge: COOKIE_MAX_AGE_SEG,
          sameSite: 'lax',
        })

        startRedirect('Entrando na sua conta...')
        navigateAfterAuth(accessToken, router, startRedirect)
        return
      }

      await runLoginWithCredentials()
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Falha no login.')
    } finally {
      setLoading(false)
    }
  }

  async function handleReactivateAccount() {
    if (!inactiveUserId || reactivating) return
    setReactivating(true)
    try {
      await nextClient(`/api/usuario/reativar?id=${encodeURIComponent(inactiveUserId)}`, {
        method: 'PUT',
      })
      setShowInactiveModal(false)
      if (inactiveProvider === 'google') {
        await restartGoogleLogin()
        return
      }
      if (email.trim() && password) {
        await runLoginWithCredentials({
          showOverlay: true,
          overlayText: 'Reativando conta...',
        })
      } else {
        toast.success('Conta reativada. Faça login novamente para continuar.')
      }
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Falha ao reativar conta.')
    } finally {
      setReactivating(false)
    }
  }

  async function handleRequestPasswordReset() {
    const trimmedEmail = email.trim()
    if (!trimmedEmail || forgotLoading) return
    setForgotLoading(true)
    try {
      await nextClient<{ success?: boolean; data?: { enviado?: boolean } }>(
        '/api/auth/solicitar-redefinicao-senha',
        {
          method: 'POST',
          body: JSON.stringify({ email: trimmedEmail }),
        },
      )
      toast.success('Link enviado para o e-mail')
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Falha ao solicitar redefinição de senha.')
    } finally {
      setForgotLoading(false)
    }
  }

  const credenciaisBloqueadas = perfis.length > 0
  const canOpenForgotPassword = email.trim().length > 0

  const inputClassName = [
    'w-full rounded-lg border-2 px-4 py-3 text-sm outline-none transition-colors',
    credenciaisBloqueadas
      ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-500 placeholder:text-neutral-400 focus-visible:border-neutral-200 focus-visible:ring-0'
      : 'bg-white text-neutral-900 placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10',
  ].join(' ')

  const inputStyleEnabled = { borderColor: inputBorder, color: colors.black }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="shrink-0 px-4 pt-4 sm:px-8 sm:pt-6">
        <a
          href="/"
          aria-label="Voltar"
          className="inline-flex cursor-pointer items-center gap-2 rounded-md p-2 text-sm font-medium"
          style={{ color: colors.black }}
        >
          <ArrowLeft className="size-4 shrink-0" strokeWidth={2} aria-hidden />
          Voltar
        </a>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:py-16">
        <div className="flex w-full max-w-[350px] flex-col items-center">
          <div className="mb-6 text-start w-full flex size-14 rounded-full text-xs font-semibold leading-tight text-white sm:text-sm">
            <img src="/betaProfileMan2.png" alt="Sentia" width={56} height={56} />
          </div>

          <h1 className="mb-3 text-left text-[32px] font-bold w-full" style={{ color: colors.black }}>
            Bem vindo de volta
          </h1>

          <SocialAuthButtons />
          <div className="my-8 h-px w-full bg-neutral-200" aria-hidden />

          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-sm font-medium"
                style={{ color: credenciaisBloqueadas ? colors.grayMuted : colors.black }}
              >
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="Seu Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                }}
                className={inputClassName}
                style={credenciaisBloqueadas ? { color: colors.grayText } : inputStyleEnabled}
                disabled={credenciaisBloqueadas}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-password"
                className="text-sm font-medium"
                style={{ color: credenciaisBloqueadas ? colors.grayMuted : colors.black }}
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Sua Senha"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                  }}
                  className={`${inputClassName} pr-12`}
                  style={credenciaisBloqueadas ? { color: colors.grayText } : inputStyleEnabled}
                  disabled={credenciaisBloqueadas}
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowPassword((prev) => !prev)
                  }}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 transition-colors hover:text-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-300"
                  aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
                  disabled={credenciaisBloqueadas}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {credenciaisBloqueadas ? (
              <Select
                className="w-full gap-1.5"
                fullWidth
                name="perfil"
                placeholder="Selecione um perfil"
                selectedKey={perfilKey ?? undefined}
                onSelectionChange={handlePerfilSelectionChange}
                variant="secondary"
              >
                <Label className="text-sm font-medium" style={{ color: colors.black }}>
                  Perfil
                </Label>
                <Select.Trigger
                  className="w-full rounded-lg border-2 px-4 py-3 text-left text-sm text-neutral-900 outline-none transition-colors focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                  style={{ borderColor: inputBorder, backgroundColor: '#fff' }}
                >
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover
                  placement="bottom start"
                  className="max-h-60 rounded-lg! p-1"
                >
                  <ListBox className="rounded-md">
                    {perfis.map((p, i) => (
                      <ListBox.Item
                        key={i}
                        id={String(i)}
                        textValue={String(p?.perfil ?? `perfil-${i}`)}
                        className="rounded-md"
                      >
                        {String(p?.perfil ?? '')}
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: colors.black }}
            >
              {loading ? 'Entrando…' : credenciaisBloqueadas ? 'Entrar' : 'Continuar'}
            </button>

          </form>

          <p className="mt-3 text-left text-[14px] w-full" style={{ color: colors.gray }}>
            Esqueceu sua senha? Redefinir acesso{' '}
            {canOpenForgotPassword ? (
              <button
                type="button"
                onClick={handleRequestPasswordReset}
                disabled={forgotLoading}
                className="font-semibold underline underline-offset-2 disabled:opacity-50"
                style={{ color: '#1DA1F2' }}
              >
                AQUI
              </button>
            ) : (
              <span className="font-semibold opacity-50 cursor-not-allowed" aria-disabled="true">
                AQUI
              </span>
            )}
          </p>
          <Button text="Não tem conta? Clique aqui 👋"
            onPress={() => router.push('/cadastro')}
            className={"mt-2 w-full"} style={{ backgroundColor: colors.blueButton }} />
        </div>
      </div>

      {showInactiveModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => { if (!reactivating) setShowInactiveModal(false) }}
        >
          <div
            className="w-full max-w-[400px] rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex justify-start">
              <img
                src="/betaProfileManSad.png"
                alt="Conta inativa"
                width={56}
                height={56}
                className="h-14 w-14"
              />
            </div>
            <h2 className="text-lg font-semibold" style={{ color: colors.black }}>
              Conta inativa
            </h2>
            <p className="mt-2 text-sm" style={{ color: colors.gray }}>
              Sua conta está inativa. Deseja reativá-la agora para continuar o acesso?
            </p>

            <div className="mt-6 flex w-full items-center gap-3">
              <button
                type="button"
                className="w-1/2 rounded-[8px] border px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 hover:cursor-pointer"
                style={{ borderColor: '#D4D4D8', color: colors.black }}
                onClick={() => setShowInactiveModal(false)}
                disabled={reactivating}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="w-1/2 rounded-[8px] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 hover:cursor-pointer"
                style={{ backgroundColor: colors.black }}
                onClick={handleReactivateAccount}
                disabled={!inactiveUserId || reactivating}
              >
                {reactivating ? 'Reativando...' : 'Reativar conta'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {redirecting ? (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/45 px-4">
          <div className="flex w-full max-w-xs flex-col items-center gap-3 rounded-xl bg-white px-6 py-5 shadow-xl">
            <Loader2 className="size-8 animate-spin text-neutral-900" aria-hidden="true" />
            <p className="text-sm font-medium" style={{ color: colors.black }}>
              {redirectingText}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
