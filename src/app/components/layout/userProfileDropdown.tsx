'use client'

import { Avatar, Dropdown } from '@heroui/react'
import { ChevronDown, LogOut, TriangleAlert } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Fragment, useLayoutEffect, useMemo, useState } from 'react'
import { useCookies } from 'react-cookie'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import { colors } from '@/app/colors'
import {
  getUserClaimsFromToken,
  initialsFromName,
} from '@/app/service/decodeJwtPayload'
import { COOKIE_ACESSO_CANAL_DENUNCIAS } from '@/app/service/acessoCanalDenuncias'
import { ADMIN_HOME_PATH, USER_HOME_PATH, isAdminToken } from '@/app/service/auth'
import { clearPostAuthRedirectClient } from '@/app/service/postLoginRedirect'
import { limparRascunhosQuestionario } from '@/app/service/limparRascunhosQuestionario'
import { limparRegistroUsoPlataformaSessao } from '@/app/service/registrarUsoPlataforma'
import { IconeConfiguracoes, IconeHome, IconeLogout, IconeUser } from '@/icons/icons'
import { supabase } from '@/app/service/supabaseClient'

function MenuIconCircle({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100"
      aria-hidden
    >
      {children}
    </span>
  )
}

export default function UserProfileDropdown({
  /** Em headers apertados (ex.: abas da Home), encurta o nome para não colidir. */
  compactName = false,
}: {
  compactName?: boolean
} = {}) {
  const router = useRouter()
  const [cookies, , removeCookie] = useCookies(['token', COOKIE_ACESSO_CANAL_DENUNCIAS])
  const [profileActive, setProfileActive] = useState(false)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useLayoutEffect(() => {
    setHydrated(true)
  }, [])

  const name = useMemo(() => {
    if (!hydrated) return null
    return getUserClaimsFromToken(cookies.token).name
  }, [hydrated, cookies.token])
  const isAdmin = useMemo(() => {
    if (!hydrated) return false
    return isAdminToken(cookies.token)
  }, [hydrated, cookies.token])

  const displayName = name ?? 'Usuário'
  const initials = hydrated ? initialsFromName(name) : '?'

  async function handleLogout() {
    await supabase.auth.signOut()
    limparRascunhosQuestionario()
    limparRegistroUsoPlataformaSessao()
    removeCookie('token', { path: '/', sameSite: 'lax' })
    removeCookie(COOKIE_ACESSO_CANAL_DENUNCIAS, { path: '/', sameSite: 'lax' })
    clearPostAuthRedirectClient()
    window.location.assign('/')
  }

  function handleMenuAction(key: string | number) {
    const k = String(key)
    if (k === 'home') router.push(isAdmin ? ADMIN_HOME_PATH : USER_HOME_PATH)
    if (k === 'profile') router.push('/settings')
    if (k === 'settings') router.push('/settings')
    if (k === 'logout') setLogoutModalOpen(true)
  }

  const iconClass = 'size-[22px] shrink-0'
  const iconStyle = { color: colors.grayText }

  return (
    <Fragment>
      <Dropdown onOpenChange={setProfileActive}>
        <Dropdown.Trigger
          className="inline-flex h-auto items-center gap-3 rounded-full border-0 bg-transparent px-2 py-1.5 shadow-none outline-none ring-0 transition-colors hover:bg-neutral-50 data-pressed:bg-neutral-50"
        >
          <Avatar size="sm">
            <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
              {initials}
            </Avatar.Fallback>
          </Avatar>
          <span
            className={`text-base font-bold ${
              compactName ? 'hidden max-w-[9rem] truncate min-[1280px]:inline' : ''
            }`}
            style={{ color: colors.black }}
          >
            {displayName}
          </span>
          <ChevronDown
            className={`size-4 shrink-0 text-neutral-500 transition-transform duration-200 ${profileActive ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </Dropdown.Trigger>
        <Dropdown.Popover
          className="min-w-[340px] rounded-2xl border border-neutral-100/90 bg-white p-3 shadow-lg shadow-neutral-200/60 outline-none"
          placement="bottom end"
          offset={8}
        >
          <Dropdown.Menu
            className="gap-0.5 p-0 outline-none"
            onAction={handleMenuAction}
          >
            <Dropdown.Item
              id="home"
              textValue="Home"
              className="cursor-pointer rounded-xl px-2 py-2.5 outline-none data-focused:bg-neutral-50"
            >
              <div className="flex w-full items-center gap-3">
                <MenuIconCircle>
                  <IconeHome className={iconClass} style={iconStyle} />
                </MenuIconCircle>
                <span className="text-sm font-bold" style={{ color: colors.black }}>
                  Home
                </span>
              </div>
            </Dropdown.Item>
            <Dropdown.Item
              id="profile"
              textValue="Perfil"
              className="cursor-pointer rounded-xl px-2 py-2.5 outline-none data-focused:bg-neutral-50"
            >
              <div className="flex w-full items-center gap-3">
                <MenuIconCircle>
                  <IconeUser className={iconClass} style={iconStyle} />
                </MenuIconCircle>
                <span className="text-sm font-bold" style={{ color: colors.black }}>
                  Perfil
                </span>
              </div>
            </Dropdown.Item>
            <Dropdown.Item
              id="settings"
              textValue="Configurações"
              className="cursor-pointer rounded-xl px-2 py-2.5 outline-none data-focused:bg-neutral-50"
            >
              <div className="flex w-full items-center gap-3">
                <MenuIconCircle>
                  <IconeConfiguracoes className={iconClass} style={iconStyle} />
                </MenuIconCircle>
                <span className="text-sm font-bold" style={{ color: colors.black }}>
                  Configurações
                </span>
              </div>
            </Dropdown.Item>
            <Dropdown.Item
              id="logout"
              textValue="Sair"
              className="cursor-pointer rounded-xl px-2 py-2.5 outline-none data-focused:bg-neutral-50"
            >
              <div className="flex w-full items-center gap-3">
                <MenuIconCircle>
                  <IconeLogout className={iconClass} style={iconStyle} />
                </MenuIconCircle>
                <span className="text-sm font-bold" style={{ color: colors.black }}>
                  Sair
                </span>
              </div>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>

      <AppConfirmModal
        isOpen={logoutModalOpen}
        onOpenChange={setLogoutModalOpen}
        icon={TriangleAlert}
        title="Sair da conta"
        description="Você deseja deslogar seu usuário?"
        descriptionClassName="text-center text-sm font-medium text-neutral-600"
        confirmText="Sim Sair"
        pendingText="Saindo..."
        onConfirm={handleLogout}
        confirmStyle={{
          backgroundColor: colors.black,
          padding: '25px 20px',
          fontWeight: '600',
          width: '100%',
        }}
      />
    </Fragment>
  )
}
