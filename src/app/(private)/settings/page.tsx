"use client"

import { TriangleAlert, Pencil, X, Check } from "lucide-react"
import Button from "@/app/components/ui/appButton"
import { colors } from '@/app/colors'
import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useCookies } from "react-cookie"
import { getUserClaimsFromToken, initialsFromName } from "@/app/service/decodeJwtPayload"
import { nextClient } from "@/app/service/nextClient"
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'
import { toast } from "@heroui/react"
import { getPasswordRules, isPasswordValid } from "@/utils/passwordRules"
import type { ReactNode } from "react"

type EditableSettingsFieldProps = {
  label: string
  value: string
  onSave: (value: string) => Promise<void>
  saving?: boolean
  type?: 'text' | 'email' | 'password'
  placeholder?: string
  validate?: (value: string) => boolean
  renderBelowInputWhenEditing?: (draft: string) => ReactNode
}

function EditableSettingsField({
  label,
  value,
  onSave,
  saving = false,
  type = 'text',
  placeholder,
  validate,
  renderBelowInputWhenEditing,
}: EditableSettingsFieldProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
    }
  }, [editing])

  function startEditing() {
    setDraft(type === 'password' ? '' : value)
    setEditing(true)
  }

  function cancelEditing() {
    setDraft(value)
    setEditing(false)
  }

  async function handleSave() {
    const trimmed = draft.trim()
    if (!trimmed || saving || (validate && !validate(trimmed))) return
    await onSave(trimmed)
    setEditing(false)
  }

  const canSave = Boolean(draft.trim()) && (!validate || validate(draft.trim()))

  const inputType = editing && type === 'password' ? 'text' : type
  const showMaskedPassword = type === 'password' && !editing

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-black">{label}</label>
      <div className="relative">
        <input
          ref={inputRef}
          readOnly={!editing}
          type={inputType}
          value={showMaskedPassword ? '' : editing ? draft : value}
          placeholder={showMaskedPassword ? (placeholder ?? '••••••••') : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={editing ? undefined : (e) => e.target.blur()}
          className={`w-full rounded-xl border px-4 py-3 text-base font-medium text-black outline-none transition placeholder:text-neutral-400 ${
            editing
              ? 'border-[#4E8CEB] pr-24 focus-visible:border-[#4E8CEB] focus-visible:ring-2 focus-visible:ring-[#4E8CEB]/30'
              : 'border-neutral-300 pr-10 cursor-default focus-visible:border-neutral-300 focus-visible:ring-0'
          }`}
        />
        {editing ? (
          <>
            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className="absolute right-14 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={`Cancelar edição de ${label.toLowerCase()}`}
            >
              <X className="size-3 text-neutral-500" />
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || !canSave}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              style={{ color: colors.blue }}
              aria-label={`Salvar ${label.toLowerCase()}`}
            >
              {saving ? (
                <span
                  className="inline-block size-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent"
                  aria-hidden="true"
                />
              ) : (
                'Salvar'
              )}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            aria-label={`Editar ${label.toLowerCase()}`}
          >
            <Pencil className="size-4 text-neutral-500" />
          </button>
        )}
      </div>
      {editing && renderBelowInputWhenEditing ? renderBelowInputWhenEditing(draft) : null}
    </div>
  )
}

function PasswordRulesHint({ password }: { password: string }) {
  const rules = getPasswordRules(password)

  return (
    <ul className="mt-2 space-y-1 text-sm leading-tight text-[#666666]">
      {rules.map((rule) => (
        <li key={rule.label} className="flex items-center gap-2">
          <span
            className={`inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border-2 transition-colors ${rule.ok ? 'border-[#047857]' : 'border-[#CCCCCC]'}`}
            style={{ backgroundColor: rule.ok ? '#047857' : colors.white }}
            aria-hidden
          >
            {rule.ok ? <Check className="size-3 text-white" strokeWidth={3} /> : null}
          </span>
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Settings() {
  useRegistrarUsoPlataformaMount('CONFIGURACOES')
  const router = useRouter()
  const [cookies, setCookie] = useCookies(['token'])
  const claims = useMemo(() => getUserClaimsFromToken(cookies.token), [cookies.token])
  const displayName = claims.name || 'Usuário'
  const displayEmail = claims.email || 'email@exemplo.com'
  const initials = initialsFromName(displayName)
  const [name, setName] = useState(displayName)
  const email = displayEmail
  const [password, setPassword] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  return (
    <div
      className="w-full max-w-5xl px-8 py-10"
      style={{
        backgroundColor: colors.white,
        minHeight: 'calc(100vh - 4rem)',
      }}
    >
      <h1 className="text-3xl text-black font-bold">Configurações</h1>

      <div className="mt-10 max-w-[760px]">
        {saveError ? (
          <p className="mb-4 text-sm font-medium text-[#A3211D]">{saveError}</p>
        ) : null}
        <div
          className="mb-6 flex h-14 w-14 items-center justify-center rounded-full text-sm font-bold"
          style={{ backgroundColor: '#DDF1F8', color: '#3D84A8' }}
        >
          {initials}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-1">
            <EditableSettingsField
              label="Nome"
              value={name}
              onSave={async (trimmed) => {
                setSavingName(true)
                setSaveError(null)
                try {
                  const resp = await nextClient<any>('/api/usuario/completar-cadastro/nome', {
                    method: 'PATCH',
                    body: JSON.stringify({ nome: trimmed }),
                  })

                  const newAccessToken = resp?.data?.accessToken
                  if (newAccessToken) {
                    setCookie('token', newAccessToken, {
                      path: '/',
                      maxAge: 60 * 60 * 24 * 7,
                      sameSite: 'lax',
                    })
                  }
                  setName(trimmed)
                  toast.success('Nome atualizado com sucesso!')
                } catch (e) {
                  setSaveError(e instanceof Error ? e.message : 'Não foi possível atualizar o nome.')
                  throw e
                } finally {
                  setSavingName(false)
                }
              }}
              saving={savingName}
            />
          </div>

          <div className="md:col-span-1" />

          <div className="md:col-span-1">
            <label className="mb-1 block text-sm font-medium text-black">Email</label>
            <input
              disabled
              readOnly
              type="email"
              value={email}
              className="w-full cursor-default rounded-xl border border-neutral-300 px-4 py-3 text-base font-medium text-black outline-none"
            />
          </div>

          <div className="md:col-span-1">
            <EditableSettingsField
              label="Senha"
              type="password"
              value={password}
              placeholder="••••••••"
              validate={isPasswordValid}
              renderBelowInputWhenEditing={(draft) => <PasswordRulesHint password={draft} />}
              onSave={async (trimmed) => {
                if (!isPasswordValid(trimmed)) {
                  setSaveError('A senha não atende aos requisitos mínimos.')
                  throw new Error('Senha inválida')
                }
                setSavingPassword(true)
                setSaveError(null)
                try {
                  await nextClient('/api/usuario/completar-cadastro/senha', {
                    method: 'PATCH',
                    body: JSON.stringify({ senha: trimmed }),
                  })
                  setPassword('')
                  toast.success('Senha atualizada com sucesso!')
                } catch (e) {
                  setSaveError(e instanceof Error ? e.message : 'Não foi possível atualizar a senha.')
                  throw e
                } finally {
                  setSavingPassword(false)
                }
              }}
              saving={savingPassword}
            />
          </div>
        </div>

        <div className="mt-10 flex gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-2xl" style={{ backgroundColor: colors.pinkLight }}>
                <TriangleAlert className="size-4" style={{ color: colors.pink }} />
              </div>
              <span className="text-black font-bold text-[24px] leading-none">Sua conta</span>
            </div>
            <p className="mt-2 max-w-[500px] text-[#666666] leading-[1.2]">
              Atenção! Esta ação é uma pausa temporária e pode ser revertida posteriormente. Seu perfil e seus dados podem ser recuperados com login posterior.
            </p>
            <Button
              text="Desativar conta"
              onPress={() => router.push('/settings/desativar')}
              style={{ backgroundColor: '#A3211D', padding: '7px 12px', fontWeight: '600', marginTop: '20px' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}