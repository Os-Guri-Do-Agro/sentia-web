'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { useCookies } from 'react-cookie'
import { Label, ListBox, Select, toast } from '@heroui/react'
import type { Key } from '@heroui/react'
import { colors } from '@/app/colors'
import { SocialAuthButtons } from '@/app/components/auth/socialAuthButtons'
import { nextClient } from '@/app/service/nextClient'

const inputBorder = '#9ec5e8'
const COOKIE_MAX_AGE_SEG = 60 * 60 * 24 * 7

type LoginApiResponse = {
  success?: boolean
  data?: { accessToken?: string; perfis?: Record<string, unknown>[] }
}

function safePostLoginPath(): string | null {
  if (typeof window === 'undefined') return null
  const from = new URLSearchParams(window.location.search).get('from')
  if (!from || !from.startsWith('/') || from.startsWith('//')) return null
  const ok =
    from.startsWith('/home') ||
    from.startsWith('/questionnaire') ||
    from.startsWith('/questionario') ||
    from.startsWith('/relatorio') ||
    from.startsWith('/settings') ||
    from.startsWith('/support')
  return ok ? from : null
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

export default function LoginPage() {
  const router = useRouter()
  const [, setCookie] = useCookies(['token'])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [forgotLoading, setForgotLoading] = useState(false)
  const [perfis, setPerfis] = useState<Record<string, unknown>[]>([])
  const [perfilKey, setPerfilKey] = useState<Key | null>(null)

  useEffect(() => {
    setPerfilKey(null)
  }, [perfis])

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

        const body = bodyLoginComPerfil(item, email, password)

        if (!body) {
          toast.danger('Preencha email e senha.')
          return
        }

        const res = await nextClient<LoginApiResponse>('/api/auth/select-perfil', {
          method: 'POST',
          body: JSON.stringify(body),
        })

        const accessToken = res.data?.accessToken

        if (!res.success || !accessToken) {
          toast.danger('Login não retornou um token válido.')
          return
        }

        setCookie('token', accessToken, {
          path: '/',
          maxAge: COOKIE_MAX_AGE_SEG,
          sameSite: 'lax',
        })

        router.push(safePostLoginPath() ?? '/home')
        return
      }

      const res = await nextClient<LoginApiResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), senha: password }),
      })

      const accessToken = res.data?.accessToken
      const perfisResposta = res.data?.perfis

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

        router.push(safePostLoginPath() ?? '/home')
      } else if (Array.isArray(perfisResposta) && perfisResposta.length > 0) {
        setPerfis(perfisResposta)
      } else {
        toast.danger('Erro no login. Contate o suporte.')
      }
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Falha no login.')
    } finally {
      setLoading(false)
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
    <div className="relative min-h-screen bg-white">
      <button
        onClick={() => router.back()}
        className="absolute left-6 top-6 z-10 flex items-center gap-2 text-sm font-medium sm:left-10 sm:top-8"
        style={{ color: colors.black }}
      >
        <ArrowLeft className="size-4 shrink-0" strokeWidth={2} />
        Voltar
      </button>

      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-28 sm:py-24">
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

          <p className="mt-7 text-left text-[14px] w-full" style={{ color: colors.gray }}>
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
          <p className="mt-1 text-left text-[14px] w-full" style={{ color: colors.gray }}>
            Ainda não tem conta? Crie uma {' '}
            <Link href="/cadastro" className="font-semibold underline underline-offset-2" style={{ color: '#1DA1F2' }}>
              AQUI
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
