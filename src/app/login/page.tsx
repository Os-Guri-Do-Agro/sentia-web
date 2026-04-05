'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { useCookies } from 'react-cookie'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import { SocialAuthButtons } from '@/app/components/auth/socialAuthButtons'
import { nextClient } from '@/app/service/nextClient'

const inputBorder = '#9ec5e8'

const COOKIE_MAX_AGE_SEG = 60 * 60 * 24 * 7

type LoginApiResponse = {
  success?: boolean
  data?: { accessToken?: string }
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

export default function LoginPage() {
  const router = useRouter()
  const [, setCookie] = useCookies(['token'])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await nextClient<LoginApiResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), senha: password }),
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
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Falha no login.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-white">
      <Link
        href="/"
        className="absolute left-6 top-6 z-10 flex items-center gap-2 text-sm font-medium sm:left-10 sm:top-8"
        style={{ color: colors.black }}
      >
        <ArrowLeft className="size-4 shrink-0" strokeWidth={2} />
        Voltar
      </Link>

      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-28 sm:py-24">
        <div className="flex w-full max-w-[400px] flex-col items-center">
          <div
            className="mb-6 flex size-14 items-center justify-center rounded-full text-xs font-semibold leading-tight text-white sm:text-sm"
            style={{ backgroundColor: colors.pink }}
          >
            Sentia
          </div>

          <h1 className="mb-8 text-center text-3xl font-bold sm:text-4xl" style={{ color: colors.black }}>
            Bem vindo de volta
          </h1>

          <SocialAuthButtons />
          <div className="my-8 h-px w-full bg-neutral-200" aria-hidden />

          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-sm font-medium" style={{ color: colors.black }}>
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Seu Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                }}
                className="w-full rounded-lg border-2 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                style={{ borderColor: inputBorder, color: colors.black }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-sm font-medium" style={{ color: colors.black }}>
                Senha
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Sua Senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                }}
                className="w-full rounded-lg border-2 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                style={{ borderColor: inputBorder, color: colors.black }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: colors.black }}
            >
              {loading ? 'Entrando…' : 'Continuar'}
            </button>
            
          </form>

          <p className="mt-10 text-center text-sm" style={{ color: colors.gray }}>
            Ainda não possui conta?{' '}
            <Link href="/cadastro" className="font-semibold underline underline-offset-2" style={{ color: colors.black }}>
              CRIAR CONTA
            </Link>
          </p>
          <p className="mt-3 text-center text-sm" style={{ color: colors.gray }}>
            Esqueceu Senha?{' '}
            <button
              type="button"
              className="font-semibold underline underline-offset-2"
              style={{ color: colors.black }}
            >
              CLIQUE AQUI
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
