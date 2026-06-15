'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { colors } from '@/app/colors'
import { SocialAuthButtons } from '@/app/components/auth/socialAuthButtons'
import { nextClient } from '../service/nextClient'
import { toast } from '@heroui/react'
import Button from '../components/ui/appButton'
import { hrefWithPostAuthRedirect, syncPostAuthRedirectFromSearch } from '@/app/service/postLoginRedirect'

const inputBorder = '#9ec5e8'

export default function CadastroPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const loginHref = hrefWithPostAuthRedirect('/login')

  useEffect(() => {
    syncPostAuthRedirectFromSearch(window.location.search)
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = email.trim()

    if (!trimmed) return
    if (!acceptedTerms) {
      toast.danger('Você precisa aceitar os Termos de uso para continuar.')
      return
    }
    setLoading(true)
    await nextClient<any>(`/api/auth/enviar-codigo-verificacao/${trimmed}`, { method: 'POST' }).then((resp) => {
      if (resp.success) {
        router.push(
          hrefWithPostAuthRedirect(
            `/cadastro/verificacao?email=${encodeURIComponent(trimmed)}`,
            window.location.search,
          ),
        )
      }
    }).catch((e) => {
      toast.danger(e instanceof Error ? e.message : 'Erro ao enviar código de verificação.')
    }).finally(() => {
      setLoading(false)
    })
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
        <div className="flex w-full max-w-[350px] flex-col items-center">
          <div className="mb-6 text-start w-full flex size-14 rounded-full text-xs font-semibold leading-tight text-white sm:text-sm">
            <img src="/betaProfileMan2.png" alt="Sentia" width={56} height={56} />
          </div>

          <h1 className="mb-0 text-start w-full text-[32px] font-bold" style={{ color: colors.black }}>
            Crie a sua conta Sentia
          </h1>
          <p className="mb-8 text-start w-full text-[20px]" style={{ color: colors.gray }}>
            Comece a sua jornada aqui :D
          </p>

          <SocialAuthButtons />
          <div className="my-8 h-px w-full bg-neutral-200" aria-hidden />

          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cadastro-email" className="text-sm font-medium" style={{ color: colors.gray }}>
                Email
              </label>
              <input
                id="cadastro-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Seu Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border-2 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                style={{ borderColor: inputBorder, color: colors.black }}
              />
            </div>

            <Button
              loading={loading}
              text="Continuar"
              type="submit"
              isDisabled={!email.trim()}
              className={`w-full ${!email.trim() ? 'cursor-not-allowed' : ''}`}
              style={!email.trim() ? { backgroundColor: colors.grayLight, color: colors.grayMuted } : undefined}
            >
              Continuar
            </Button>

          </form>

          <label className="mt-4 flex w-full items-start gap-2 text-start text-[14px]" style={{ color: colors.gray }}>
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`mt-[2px] inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] transition-colors border-2 ${acceptedTerms ? 'border-[#047857]' : 'border-grayBackground'}`}
              style={{ backgroundColor: acceptedTerms ? '#047857' : colors.white }}
              aria-hidden
            >
              {acceptedTerms ? <Check className="size-3.5 text-white" strokeWidth={3} /> : null}
            </span>
            <span>
              Ao prosseguir com sua conta você concorda com nossos{' '}
              <Link href="/policy" className="font-semibold underline underline-offset-2" style={{ color: '#1DA1F2' }}>
                Termos de uso
              </Link>
            </span>
          </label>
          <p className="mt-2 text-start w-full text-[14px]" style={{ color: colors.gray }}>
            Já possui uma conta? Faça{' '}
            <Link href={loginHref} className="font-semibold underline underline-offset-2" style={{ color: '#1DA1F2' }}>
              LOGIN
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
