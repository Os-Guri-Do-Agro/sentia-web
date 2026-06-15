'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { ClipboardEvent, FormEvent, KeyboardEvent, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { colors } from '@/app/colors'
import { maskEmailForDisplay } from '@/utils/maskEmailForDisplay'
import { nextClient } from '@/app/service/nextClient'
import Button from '@/app/components/ui/appButton'
import { toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { USER_HOME_PATH } from '@/app/service/auth'
import {
  choosePostAuthNavigation,
  clearPostAuthRedirectClient,
  syncPostAuthRedirectFromSearch,
} from '@/app/service/postLoginRedirect'

const CODE_LENGTH = 5
const MAX_DISPLAY_SECONDS = 5 * 60
const COOKIE_MAX_AGE_SEG = 60 * 60 * 24 * 7

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function getRemainingSecondsFromCodeWindow(expirationIso?: string, createdAtIso?: string): number {
  if (!expirationIso || !createdAtIso) return 0

  const expirationMs = new Date(expirationIso).getTime()
  const createdAtMs = new Date(createdAtIso).getTime()
  if (Number.isNaN(expirationMs) || Number.isNaN(createdAtMs)) return 0

  const totalWindowSeconds = Math.floor((expirationMs - createdAtMs) / 1000)
  if (totalWindowSeconds <= 0) return 0

  const elapsedSeconds = Math.floor((Date.now() - createdAtMs) / 1000)
  return Math.max(0, totalWindowSeconds - elapsedSeconds)
}

function CadastroVerificacaoPageInner() {
  const router = useRouter()
  const [, setCookie] = useCookies(['token'])
  const searchParams = useSearchParams()
  const emailFromRoute = searchParams.get('email')?.trim() ?? ''

  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null)
  const [isResending, setIsResending] = useState(false)
  const [codeInvalid, setCodeInvalid] = useState(false)
  const [codeErrorMessage, setCodeErrorMessage] = useState('Código inválido')
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])
  const [loading, setLoading] = useState(false)
  const maskedEmailDisplay = useMemo(() => maskEmailForDisplay(emailFromRoute), [emailFromRoute])

  const isCodeComplete = useMemo(() => code.every((digit) => digit !== ''), [code])

  useEffect(() => {
    syncPostAuthRedirectFromSearch(window.location.search)
    if (!emailFromRoute) {
      router.replace('/cadastro')
    }
    buscarCodigoExistente()
  }, [emailFromRoute, router])

  useEffect(() => {
    if (remainingSeconds === null) return
    const id = window.setInterval(() => {
      setRemainingSeconds((s) => {
        if (s === null) return s
        return s <= 0 ? 0 : s - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [remainingSeconds])

  async function buscarCodigoExistente() {
    await nextClient<any>(`/api/auth/buscar-codigo-existente/${emailFromRoute}`, { method: 'GET' }).then((resp) => {
      if (resp.success) {
        const seconds = getRemainingSecondsFromCodeWindow(resp.data?.expiracao, resp.data?.createdAt)
        setRemainingSeconds(Math.min(seconds, MAX_DISPLAY_SECONDS))
      }
    }).catch((e) => {
      toast.danger(e instanceof Error ? e.message : 'Erro ao buscar código.')
    })
  }

  function handleCodeChange(index: number, value: string) {
    if (codeInvalid) {
      setCodeInvalid(false)
      setCodeErrorMessage('Código inválido')
    }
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

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    if (codeInvalid) {
      setCodeInvalid(false)
      setCodeErrorMessage('Código inválido')
    }
    const pastedDigits = event.clipboardData.getData('text').replace(/\D/g, '')
    if (!pastedDigits) return

    const nextCode = [...code]
    for (let i = 0; i < pastedDigits.length && index + i < CODE_LENGTH; i++) {
      nextCode[index + i] = pastedDigits[i]
    }
    setCode(nextCode)

    const nextFocusIndex = Math.min(index + pastedDigits.length, CODE_LENGTH - 1)
    inputRefs.current[nextFocusIndex]?.focus()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isCodeComplete) return
    router.push(USER_HOME_PATH)
  }

  if (!emailFromRoute) {
    return (
      <div className="min-h-screen bg-white" aria-busy="true" />
    )
  }

  async function reenviarCodigo() {
    if (isResending) return
    if (codeInvalid) {
      setCodeInvalid(false)
      setCodeErrorMessage('Código inválido')
    }
    setIsResending(true)
    try {
      const resp = await nextClient<any>(`/api/auth/enviar-codigo-verificacao/${emailFromRoute}`, { method: 'POST' })
      if (resp.success) {
        await buscarCodigoExistente()
      }
    } finally {
      setIsResending(false)
    }
  }

  async function validarCodigo() {
    if (!isCodeComplete) return
    setCodeInvalid(false)
    setCodeErrorMessage('Código inválido')
    setLoading(true)
    let body = {
      email: emailFromRoute,
      codigo: code.join(''),
    }
    await nextClient<any>(`/api/auth/validar-codigo-verificacao`,
      {
        method: 'POST', body: JSON.stringify(body)

      }).then((resp) => {
        const accessToken = resp?.data?.accessToken
        if (resp.success && accessToken) {
          setCookie('token', accessToken, {
            path: '/',
            maxAge: COOKIE_MAX_AGE_SEG,
            sameSite: 'lax',
          })
          const { path, clearRedirectCookie } = choosePostAuthNavigation(
            accessToken,
            window.location.search,
          )
          if (clearRedirectCookie) clearPostAuthRedirectClient()
          router.push(path)
        }
      }).catch((e) => {
        setCodeInvalid(true)
        const msg = e instanceof Error ? e.message : 'Erro ao validar código.'
        setCodeErrorMessage(msg)
        toast.danger(msg)
      })
      .finally(() => {
        setLoading(false)
      })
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
              Tempo restante:{' '}
              <span style={{ color: colors.black }}>
                {remainingSeconds === null ? '--:--' : formatTime(remainingSeconds)}
              </span>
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
                  onPaste={(event) => handlePaste(index, event)}
                    className={`h-20 w-20 rounded-2xl border text-center text-3xl outline-none transition-colors ${isCodeComplete && !codeInvalid ? 'border-black focus:border-black focus:ring-2 focus:ring-black/20' : 'border-[#D4D4D8] focus:border-[#2196F3] focus:ring-2 focus:ring-[#2196F3]/20'}`}
                  style={{ color: codeInvalid ? '#A3211D' : colors.black }}
                  aria-label={`Dígito ${index + 1} do código`}
                />
              ))}
            </div>
            {codeInvalid ? (
              <p className="mt-1 ml-[-70px] w-full text-left text-[12px] font-semibold" style={{ color: '#A3211D' }}>
                {codeErrorMessage}
              </p>
            ) : null}

            <button
              onClick={reenviarCodigo}
              type="button"
              disabled={isResending}
              className="mt-6 flex w-full items-center justify-center gap-2 text-center text-[20px] font-semibold disabled:cursor-not-allowed disabled:opacity-70"
              style={{ color: '#2196F3' }}
            >
              {isResending ? (
                <>
                  <span
                    className="inline-block h-5 w-5 animate-[spin_1.6s_linear_infinite] rounded-full border-2 border-[#2196F3] border-t-transparent"
                    aria-hidden="true"
                  />
                  Reenviando...
                </>
              ) : (
                'Reenviar código'
              )}
            </button>

            <Button
              text="Continuar"
              className={`mt-4 w-full ${!isCodeComplete ? 'opacity-50' : ''}`}
              onClick={validarCodigo}
              loading={loading}
            >
              Continuar
            </Button>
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
