"use client"

import { TriangleAlert, Pencil } from "lucide-react"
import Button from "@/app/components/ui/appButton"
import AppConfirmModal from "@/app/components/ui/appConfirmModal"
import { colors } from '@/app/colors'
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useCookies } from "react-cookie"
import { getUserClaimsFromToken, initialsFromName } from "@/app/service/decodeJwtPayload"
import { nextClient } from "@/app/service/nextClient"
import { toast } from "@heroui/react"

export default function Settings() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const [cookies, setCookie] = useCookies(['token'])
  const claims = useMemo(() => getUserClaimsFromToken(cookies.token), [cookies.token])
  const displayName = claims.name || 'Usuário'
  const displayEmail = claims.email || 'email@exemplo.com'
  const initials = initialsFromName(displayName)
  const [name, setName] = useState(displayName)
  const [email, setEmail] = useState(displayEmail)
  const [password, setPassword] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleSaveName() {
    const trimmed = name.trim()
    if (!trimmed || savingName) return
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
    } finally {
      setSavingName(false)
    }
  }

  async function handleSavePassword() {
    const trimmed = password.trim()
    if (!trimmed || savingPassword) return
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
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div
      className="mx-auto w-full max-w-5xl px-8 py-10"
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
            <label className="mb-1 block text-sm font-medium text-black">Nome</label>
            <div className="relative">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-4 py-3 pr-10 text-base font-medium text-black outline-none transition focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
              />
              <button
                type="button"
                onClick={handleSaveName}
                disabled={savingName || !name.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Salvar nome"
              >
                {savingName ? (
                  <span
                    className="inline-block size-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent"
                    aria-hidden="true"
                  />
                ) : (
                  <Pencil className="size-4 text-neutral-500" />
                )}
              </button>
            </div>
          </div>

          <div className="md:col-span-1" />

          <div className="md:col-span-1">
            <label className="mb-1 block text-sm font-medium text-black">Email</label>
            <input
              disabled
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-base font-medium text-black outline-none transition focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
            />
          </div>

          <div className="md:col-span-1">
            <label className="mb-1 block text-sm font-medium text-black">Senha</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-neutral-300 px-4 py-3 pr-10 text-base font-medium text-black outline-none transition placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
              />
              <button
                type="button"
                onClick={handleSavePassword}
                disabled={savingPassword || !password.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Salvar senha"
              >
                {savingPassword ? (
                  <span
                    className="inline-block size-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent"
                    aria-hidden="true"
                  />
                ) : (
                  <Pencil className="size-4 text-neutral-500" />
                )}
              </button>
            </div>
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
              onPress={() => setIsOpen(true)}
              style={{ backgroundColor: '#A3211D', padding: '7px 12px', fontWeight: '600', marginTop: '20px' }}
            />
          </div>
        </div>
      </div>

      <AppConfirmModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        icon={TriangleAlert}
        title="Desativar conta!"
        description="Você deseja desativar sua conta? Esta ação poderá ser revertida depois."
        confirmText="Desativar conta"
        confirmStyle={{
          backgroundColor: '#A3211D',
          padding: '25px 20px',
          fontWeight: '400',
          width: '100%',
        }}
        onConfirm={() => router.push('/')}
      />
    </div>
  )
}