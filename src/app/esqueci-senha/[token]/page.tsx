'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react'
import { Check, Eye, EyeOff } from 'lucide-react'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'

const inputBorder = '#9ec5e8'

function TelaBloqueioRedefinicao({
  titulo,
  descricao,
}: {
  titulo: string
  descricao: string
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header
        className="flex h-14 shrink-0 items-center justify-center border-b bg-white px-4"
        style={{ borderColor: colors.grayLight }}
      >
        <span className="text-lg font-bold tracking-tight" style={{ color: colors.black }}>
          Sentia.
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-[500px] flex-col items-center text-center">
          <img className="h-[72px] w-[72px]" src="/betaProfile.png" alt="" />
          <h1 className="mt-6 text-2xl font-bold leading-snug text-black sm:text-[26px]">{titulo}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed" style={{ color: colors.grayText }}>
            {descricao}
          </p>
        </div>
      </main>
    </div>
  )
}

function EsqueciSenhaContent() {
  const router = useRouter()
  const params = useParams()
  const resetToken = useMemo(
    () => decodeURIComponent(typeof params.token === 'string' ? params.token : ''),
    [params.token],
  )

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [validatingToken, setValidatingToken] = useState(true)
  const [tokenBloqueado, setTokenBloqueado] = useState(false)
  const [bloqueioMotivo, setBloqueioMotivo] = useState<'expirado' | 'utilizado' | null>(null)

  const hasMinLength = password.length >= 6
  const hasUppercase = /[A-Z]/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)
  const passwordRulesOk = hasMinLength && hasUppercase && hasSpecial
  const passwordsMatch = password.length > 0 && password === confirmPassword
  const canSubmit = passwordRulesOk && passwordsMatch && Boolean(resetToken)

  const rules = useMemo(
    () => [
      { ok: hasMinLength, label: 'Pelo menos 6 letras' },
      { ok: hasUppercase, label: 'Pelo menos 1 Maiúscula' },
      { ok: hasSpecial, label: 'Pelo menos 1 Caracter especial' },
    ],
    [hasMinLength, hasUppercase, hasSpecial],
  )

  useEffect(() => {
    let cancelled = false

    async function validarToken() {
      if (!resetToken) {
        if (!cancelled) {
          setTokenBloqueado(true)
          setBloqueioMotivo('expirado')
          setValidatingToken(false)
        }
        return
      }
      try {
        const resp = await nextClient<{ success?: boolean; data?: { expirado?: boolean; utilizado?: boolean } }>(
          `/api/auth/validar-redefinicao-senha?token=${encodeURIComponent(resetToken)}`,
          { method: 'GET' },
        )
        if (cancelled) return
        const expirado = Boolean(resp?.data?.expirado)
        const utilizado = Boolean(resp?.data?.utilizado)
        if (expirado || utilizado) {
          setTokenBloqueado(true)
          setBloqueioMotivo(expirado ? 'expirado' : 'utilizado')
        } else {
          setTokenBloqueado(false)
          setBloqueioMotivo(null)
        }
      } catch {
        if (!cancelled) {
          setTokenBloqueado(true)
          setBloqueioMotivo('expirado')
        }
      } finally {
        if (!cancelled) setValidatingToken(false)
      }
    }

    void validarToken()
    return () => {
      cancelled = true
    }
  }, [resetToken])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    try {
      const resp = await nextClient<{ success?: boolean; data?: { alterado?: boolean } }>(
        '/api/auth/redefinir-senha',
        {
          method: 'POST',
          body: JSON.stringify({ token: resetToken, senha: password }),
        },
      )

      if (resp?.success && resp?.data?.alterado) {
        toast.success('Senha redefinida com sucesso.')
        router.push('/login')
        return
      }

      toast.danger('Não foi possível redefinir a senha.')
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Falha ao redefinir senha.')
    } finally {
      setLoading(false)
    }
  }

  if (validatingToken) {
    return <div className="min-h-screen bg-white" aria-busy="true" />
  }

  if (tokenBloqueado) {
    return (
      <TelaBloqueioRedefinicao
        titulo={bloqueioMotivo === 'utilizado' ? 'Link de redefinição já utilizado' : 'Link de redefinição expirado'}
        descricao={
          bloqueioMotivo === 'utilizado'
            ? 'Este link já foi utilizado anteriormente. Solicite uma nova redefinição de senha para continuar.'
            : 'Este link não é mais válido. Solicite um novo e-mail de redefinição e tente novamente.'
        }
      />
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <header
        className="relative z-50 w-full shrink-0 border-b border-neutral-200"
        style={{ backgroundColor: colors.white }}
      >
        <div className="mx-auto grid h-[72px] w-full max-w-screen-2xl items-center gap-x-3 px-8 sm:px-10 md:px-14 lg:px-16 xl:px-20 2xl:px-28">
          <div className="min-w-0 justify-self-start">
            <Link href="/">
              <Image
                src="/logoSentiaBlack.png"
                alt="Sentia"
                width={150}
                height={48}
                className="w-[90px] object-contain"
                priority
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-[400px] flex-col items-center">
          <div className="mb-4 flex h-[56px] w-[56px] shrink-0 items-center justify-center self-start rounded-full">
            <img src="/betaProfileMan2.png" alt="" width={54} height={54} />
          </div>

          <h1 className="w-full text-start text-[32px] font-bold leading-none text-black">Redefinir senha</h1>
          <p className="mt-2 w-full text-start text-[20px]" style={{ color: colors.gray }}>
            Sua nova senha deverá ter:
          </p>

          <ul className="mt-1 w-full space-y-1 text-[20px] leading-tight" style={{ color: colors.gray }}>
            {rules.map((rule) => (
              <li key={rule.label} className="flex items-center gap-2">
                <span
                  className={`inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] border-2 transition-colors ${rule.ok ? 'border-[#047857]' : 'border-grayBackground'}`}
                  style={{ backgroundColor: rule.ok ? '#047857' : colors.white }}
                  aria-hidden
                >
                  {rule.ok ? <Check className="size-3.5 text-white" strokeWidth={3} /> : null}
                </span>
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit} className="mt-6 flex w-full flex-col gap-4">
            <div>
              <label htmlFor="redefinir-nova-senha" className="mb-1 block text-[14px] font-semibold text-black">
                Nova Senha
              </label>
              <div className="relative">
                <input
                  id="redefinir-nova-senha"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Nova Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border-2 px-4 py-2.5 pr-12 text-[16px] outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                  style={{ borderColor: inputBorder, color: colors.black }}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 transition-colors hover:text-neutral-700"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="redefinir-confirme-senha" className="mb-1 block text-[14px] font-semibold text-black">
                Confirme Senha
              </label>
              <div className="relative">
                <input
                  id="redefinir-confirme-senha"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Confirme Senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border-2 px-4 py-2.5 pr-12 text-[16px] outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                  style={{ borderColor: inputBorder, color: colors.black }}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 transition-colors hover:text-neutral-700"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Esconder confirmação' : 'Mostrar confirmação'}
                >
                  {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              text="Continuar"
              loading={loading}
              className={`mt-1 w-full ${!canSubmit ? 'cursor-not-allowed' : ''}`}
              isDisabled={!canSubmit}
              style={{ backgroundColor: canSubmit ? colors.black : colors.grayBackground }}
            />
          </form>

          <p className="mt-6 text-center text-[16px]" style={{ color: colors.gray }}>
            Dificuldades? chame{' '}
            <a href="mailto:ola@wearesentia.com.br" className="font-semibold" style={{ color: '#2196F3' }}>
              ola@wearesentia.com.br
            </a>
          </p>
        </div>
      </main>
    </div>
  )
}

export default function EsqueciSenhaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white" aria-busy="true" />
      }
    >
      <EsqueciSenhaContent />
    </Suspense>
  )
}
