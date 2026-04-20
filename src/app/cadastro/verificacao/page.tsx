'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { FormEvent, KeyboardEvent, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { colors } from '@/app/colors'
import { maskEmailForDisplay } from '@/utils/maskEmailForDisplay'

const CODE_LENGTH = 5
const TIMER_INITIAL_SECONDS = 5 * 60

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function CadastroVerificacaoPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emailFromRoute = searchParams.get('email')?.trim() ?? ''

  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [remainingSeconds, setRemainingSeconds] = useState(TIMER_INITIAL_SECONDS)
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  const maskedEmailDisplay = useMemo(() => maskEmailForDisplay(emailFromRoute), [emailFromRoute])

  const isCodeComplete = useMemo(() => code.every((digit) => digit !== ''), [code])

  useEffect(() => {
    if (!emailFromRoute) {
      router.replace('/cadastro')
    }
  }, [emailFromRoute, router])

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSeconds((s) => (s <= 0 ? 0 : s - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  function handleCodeChange(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1)
    const nextCode = [...code]
    nextCode[index] = digit
    setCode(nextCode)

    if (digit && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isCodeComplete) return
    router.push('/home')
  }

  if (!emailFromRoute) {
    return (
      <div className="min-h-screen bg-white" aria-busy="true" />
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="relative z-50 w-full shrink-0 border-b border-neutral-200" style={{ backgroundColor: colors.white }}>
        <div
          className="mx-auto grid h-[72px] w-full max-w-screen-2xl items-center gap-x-3 px-8 sm:px-10 md:px-14 lg:px-16 xl:px-20 2xl:px-28"
        >
          <div className="min-w-0 justify-self-start">
            <Image
              src="/logoSentiaBlack.png"
              alt="Sentia"
              width={150}
              height={48}
              className="w-[90px] object-contain"
              priority
            />
          </div>
        </div>
      </header>

      <main className="flex min-h-[calc(100vh-57px)] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-[360px] flex-col items-center text-center">
          <div className="flex flex-col justify-start ">
            <div className="mb-4 flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full">
              <img src="/betaProfileMan2.png" alt="Perfil" width={56} height={56} />
            </div>

            <h1 className="w-full text-[32px] leading-none font-bold text-start" style={{ color: colors.black }}>
              Verifique seu código
            </h1>
            <p className="mt-2 w-full text-[22px] text-start" style={{ color: colors.gray }}>
              Enviamos um código de validação para o Email{' '}
              <span className="font-bold text-black">{maskedEmailDisplay}</span>
            </p>

            <p className="mt-2 w-full text-[22px] font-normal tracking-[-0.02em] text-start" style={{ color: colors.gray }}>
              Tempo restante: <span style={{ color: colors.black }}>{formatTime(remainingSeconds)}</span>
            </p>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 flex w-full flex-col items-center">
            <div className="flex w-full justify-center gap-2.5">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[index] = element
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  onChange={(event) => handleCodeChange(index, event.target.value)}
                  onKeyDown={(event) => handleKeyDown(index, event)}
                  className="h-20 w-20 rounded-2xl border border-[#D4D4D8] text-center text-3xl outline-none transition-colors focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20"
                  style={{ color: colors.black }}
                  aria-label={`Dígito ${index + 1} do código`}
                />
              ))}
            </div>

            <button type="button" className="mt-6 w-full text-center text-[20px] font-semibold" style={{ color: '#2196F3' }}>
              Reenviar código
            </button>

            <button
              type="submit"
              disabled={!isCodeComplete}
              className="mt-4 w-full rounded-lg py-2 text-[18px] font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: isCodeComplete ? colors.black : colors.grayBackground }}
            >
              Continuar
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default function CadastroVerificacaoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white" aria-busy="true" />
      }
    >
      <CadastroVerificacaoPageInner />
    </Suspense>
  )
}
