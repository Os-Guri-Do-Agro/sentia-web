'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Eye, EyeOff } from 'lucide-react'
import { useCookies } from 'react-cookie'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import { tokenNeedsProfileSetup } from '@/app/service/auth'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { nextClient } from '@/app/service/nextClient'
import {
  clearPostAuthRedirectClient,
  finalizePostAuthRedirectPath,
  resolvePostAuthDestination,
} from '@/app/service/postLoginRedirect'
import { IconeUser } from '@/icons/icons'

const COOKIE_MAX_AGE_SEG = 60 * 60 * 24 * 7

type SetupStep = 'auto' | 'name' | 'done'

function extractAccessToken(resp: unknown): string | null {
  if (!resp || typeof resp !== 'object') return null
  const root = resp as Record<string, unknown>
  const data = root.data
  if (data && typeof data === 'object') {
    const nested = (data as Record<string, unknown>).accessToken
    if (typeof nested === 'string' && nested.trim()) return nested.trim()
  }
  const direct = root.accessToken
  if (typeof direct === 'string' && direct.trim()) return direct.trim()
  return null
}

export default function ProfileSetupModals() {
  const router = useRouter()
  const [cookies, setCookie] = useCookies(['token'])
  const token = cookies.token
  const [setupStep, setSetupStep] = useState<SetupStep>('auto')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [savingName, setSavingName] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const needsNameAfterPassword = useRef(false)
  const hadActiveSetupRef = useRef(false)

  const claims = useMemo(() => getUserClaimsFromToken(token), [token])

  useEffect(() => {
    if (!token || setupStep !== 'auto') return
    needsNameAfterPassword.current = !claims.name
  }, [token, claims.name, setupStep])

  const phase = useMemo(() => {
    if (setupStep === 'done') return 'done' as const
    if (setupStep === 'name') return 'name' as const
    if (!token) return 'checking' as const
    if (tokenNeedsProfileSetup(token)) return 'password' as const
    return 'done' as const
  }, [token, setupStep])

  useEffect(() => {
    if (phase === 'password' || phase === 'name') {
      hadActiveSetupRef.current = true
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'done' || !hadActiveSetupRef.current) return
    hadActiveSetupRef.current = false
    const dest = resolvePostAuthDestination('')
    clearPostAuthRedirectClient()
    if (dest) router.push(finalizePostAuthRedirectPath(dest))
  }, [phase, router])

  const hasMinLength = password.length >= 6
  const hasUppercase = /[A-Z]/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)
  const passwordValid = hasMinLength && hasUppercase && hasSpecial

  function applyNewToken(newAccessToken: string | null) {
    if (!newAccessToken) return
    setCookie('token', newAccessToken, {
      path: '/',
      maxAge: COOKIE_MAX_AGE_SEG,
      sameSite: 'lax',
    })
  }

  async function continueToNameModal() {
    if (!passwordValid) return
    setSavingPassword(true)
    setError(null)
    try {
      const resp = await nextClient<unknown>('/api/usuario/completar-cadastro/senha', {
        method: 'PATCH',
        body: JSON.stringify({ senha: password }),
      })
      applyNewToken(extractAccessToken(resp))
      setPassword('')
      if (needsNameAfterPassword.current) {
        setSetupStep('name')
      } else {
        setSetupStep('done')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar a senha.')
    } finally {
      setSavingPassword(false)
    }
  }

  async function finishProfileSetup() {
    if (!profileName.trim()) return
    setSavingName(true)
    setError(null)
    try {
      const resp = await nextClient<unknown>('/api/usuario/completar-cadastro/nome', {
        method: 'PATCH',
        body: JSON.stringify({ nome: profileName.trim() }),
      })
      applyNewToken(extractAccessToken(resp))
      setSetupStep('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar o nome.')
    } finally {
      setSavingName(false)
    }
  }

  if (phase === 'checking' || phase === 'done') return null

  return (
    <>
      {error ? (
        <p className="fixed left-1/2 top-4 z-[70] -translate-x-1/2 rounded-lg bg-white px-4 py-2 text-sm font-medium shadow-lg" style={{ color: '#b91c1c' }}>
          {error}
        </p>
      ) : null}

      {phase === 'password' && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#000000]/30 p-4">
          <div className="w-full max-w-[400px] rounded-2xl bg-white p-4 shadow-xl">
            <div className="mb-2 flex h-[56px] w-[56px] items-center justify-center rounded-full">
              <img src="/betaProfileMan2.png" alt="Perfil" width={56} height={56} />
            </div>
            <h2 className="text-[32px] font-bold leading-none text-black">Crie uma senha</h2>
            <p className="mt-1 text-[20px]" style={{ color: colors.gray }}>
              Sua nova senha deverá ter:
            </p>
            <ul className="mt-2 space-y-1 text-[20px] leading-tight" style={{ color: colors.gray }}>
              {[
                { ok: hasMinLength, label: 'Pelo menos 6 letras' },
                { ok: hasUppercase, label: 'Pelo menos 1 Maiúscula' },
                { ok: hasSpecial, label: 'Pelo menos 1 Carácter especial' },
              ].map((rule) => (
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
            <div className="mt-3">
              <label className="mb-1 block text-[14px] font-semibold text-black">Nova Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Sua Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border-2 px-4 py-2.5 pr-12 text-[16px] outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                  style={{ borderColor: '#9ec5e8', color: colors.black }}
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
            <Button
              text="Continuar"
              className={`mt-4 w-full ${!passwordValid ? 'cursor-not-allowed' : ''}`}
              onPress={continueToNameModal}
              isDisabled={!passwordValid}
              loading={savingPassword}
              style={{ backgroundColor: passwordValid ? colors.black : colors.grayBackground }}
            />
            <p className="mt-4 text-center text-[16px]" style={{ color: colors.gray }}>
              Dificuldades? Chame{' '}
              <a
                href="https://mail.google.com/mail/?view=cm&to=ola@wearesentia.com.br"
                onClick={(event) => {
                  event.preventDefault()
                  window.open(
                    'https://mail.google.com/mail/?view=cm&to=ola@wearesentia.com.br',
                    '_blank',
                    'width=600,height=600',
                  )
                }}
                className="font-semibold"
                style={{ color: '#2196F3' }}
              >
                ola@wearesentia.com.br
              </a>
            </p>
          </div>
        </div>
      )}

      {phase === 'name' && (
        <div className="fixed inset-0 z-61 flex items-center justify-center bg-[#000000]/30 p-4">
          <div className="w-full max-w-[400px] rounded-2xl bg-white p-4 shadow-xl">
            <div className="mb-2 flex h-[64px] w-[64px] items-center justify-center rounded-full bg-neutral-100">
              <IconeUser className="size-[40px]" />
            </div>
            <h2 className="text-[32px] font-bold leading-none text-black">Complete seu perfil</h2>
            <p className="mt-1 text-[20px]" style={{ color: colors.gray }}>
              Por gentileza forneça seu nome.
            </p>
            <div className="mt-4">
              <label className="mb-1 block text-[14px] font-semibold text-black">Nome</label>
              <input
                type="text"
                placeholder="Seu Nome"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-xl border-2 px-4 py-2.5 text-[20px] outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                style={{ borderColor: '#9ec5e8', color: colors.black }}
              />
            </div>
            <Button
              text="Salvar"
              className={`mt-4 w-full ${!profileName.trim() ? 'cursor-not-allowed' : ''}`}
              onPress={finishProfileSetup}
              isDisabled={!profileName.trim()}
              loading={savingName}
              style={{ backgroundColor: profileName.trim() ? colors.black : colors.grayBackground }}
            />
          </div>
        </div>
      )}
    </>
  )
}
