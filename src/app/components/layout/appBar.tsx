'use client'

import { Avatar, Dropdown, Label } from '@heroui/react'
import { ArrowRight, Settings, Home, User, Users, ChevronRight, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { useCookies } from 'react-cookie'
import { colors } from '@/app/colors'
import {
  getUserClaimsFromToken,
  initialsFromDisplay,
} from '@/app/service/decodeJwtPayload'

export default function Appbar() {
  const router = useRouter()
  const [cookies, , removeCookie] = useCookies(['token'])
  const [profileActive, setProfileActive] = useState(false)

  const { email, name } = useMemo(
    () => getUserClaimsFromToken(cookies.token),
    [cookies.token],
  )
  const displayName = name || 'Usuário'
  const shortName = displayName.split(/\s+/)[0] || displayName
  const displayEmail = email ?? ''
  const initials = initialsFromDisplay(name, email)

  function handleLogout() {
    removeCookie('token', { path: '/', sameSite: 'lax' })
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="h-16 flex items-center justify-end px-5" style={{ backgroundColor: colors.white }}>
      <Dropdown onOpenChange={setProfileActive}>
        <Dropdown.Trigger className="rounded-full">
          <div className="flex items-center gap-3">
            <Avatar size="sm">
              <Avatar.Fallback delayMs={600}>{initials}</Avatar.Fallback>
            </Avatar>
            <span className="font-bold" style={{ color: colors.black }}>{shortName}</span>
            {profileActive ? <ChevronDown /> : <ChevronRight />}
          </div>
        </Dropdown.Trigger>
        <Dropdown.Popover>
          <div className="px-3 pt-3 pb-1">
            <div className="flex items-center gap-2">
              <Avatar size="sm">
                <Avatar.Fallback delayMs={600}>{initials}</Avatar.Fallback>
              </Avatar>
              <div className="flex flex-col gap-0">
                <p className="text-sm leading-5 font-medium" style={{ color: colors.black }}>
                  {displayName}
                </p>
                {displayEmail ? (
                  <p className="text-xs leading-none text-muted">{displayEmail}</p>
                ) : null}
              </div>
            </div>
          </div>
          <Dropdown.Menu>
            <Dropdown.Item id="home" textValue="Home" className="flex justify-between">
              <Label style={{ color: colors.black }}>Home</Label>
              <Home className="size-3.5 text-muted" />
            </Dropdown.Item>
            <Dropdown.Item id="profile" textValue="Profile" className="flex justify-between">
              <Label style={{ color: colors.black }}>Profile</Label>
              <User className="size-3.5 text-muted" />
            </Dropdown.Item>
            <Dropdown.Item id="settings" textValue="Settings">
              <div className="flex w-full items-center justify-between gap-2">
                <Label style={{ color: colors.black }}>Settings</Label>
                <Settings className="size-3.5 text-muted" />
              </div>
            </Dropdown.Item>
            <Dropdown.Item id="new-project" textValue="New project">
              <div className="flex w-full items-center justify-between gap-2">
                <Label style={{ color: colors.black }}>Create Team</Label>
                <Users className="size-3.5 text-muted" />
              </div>
            </Dropdown.Item>
            <Dropdown.Item id="logout" textValue="Logout" variant="danger">
              <div
                className="flex w-full cursor-pointer items-center justify-between gap-2"
                role="presentation"
                onClick={handleLogout}
              >
                <Label>Log Out</Label>
                <ArrowRight className="size-3.5 text-danger" />
              </div>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </header>
  )
}