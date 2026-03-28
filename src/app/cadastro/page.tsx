'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { colors } from '@/app/colors'
import { SocialAuthButtons } from '@/app/components/auth/socialAuthButtons'

const inputBorder = '#9ec5e8'

export default function CadastroPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    router.push('/home')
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
            className="mb-6 flex size-14 items-center justify-center rounded-full text-xs font-semibold lowercase leading-tight text-white sm:text-sm"
            style={{ backgroundColor: colors.pink }}
          >
            sentia
          </div>

          <h1 className="mb-3 text-center text-3xl font-bold sm:text-4xl" style={{ color: colors.black }}>
            Crie a sua conta Sentia
          </h1>
          <p className="mb-8 text-center text-sm sm:text-base" style={{ color: colors.gray }}>
            Comece a sua jornada com a maneira mais simples de estar de acordo com a NR-1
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
                placeholder="Seu Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border-2 bg-white px-4 py-3 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                style={{ borderColor: inputBorder, color: colors.black }}
              />
            </div>

            <button
              type="submit"
              className="mt-1 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: colors.black }}
            >
              Continuar
            </button>
          </form>

          <p className="mt-10 text-center text-sm" style={{ color: colors.gray }}>
            Ao logar, você concorda com nossos{' '}
            <button
              type="button"
              className="font-semibold underline underline-offset-2"
              style={{ color: colors.black }}
            >
              TERMOS
            </button>
          </p>
          <p className="mt-3 text-center text-sm" style={{ color: colors.gray }}>
            Já possui uma conta? Faça{' '}
            <Link href="/login" className="font-semibold underline underline-offset-2" style={{ color: colors.black }}>
              LOGIN
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
