'use client'

import { useLayoutEffect, useMemo, useState } from 'react'
import { useCookies } from 'react-cookie'
import { privateHomePathForToken } from '@/app/service/auth'
import { getUserClaimsFromToken, initialsFromName } from '@/app/service/decodeJwtPayload'

export function useLandingSession() {
  const [cookies] = useCookies(['token'])
  const [hydrated, setHydrated] = useState(false)

  useLayoutEffect(() => {
    setHydrated(true)
  }, [])

  const { name: claimName, email: claimEmail } = useMemo(
    () => (hydrated ? getUserClaimsFromToken(cookies.token) : { name: null, email: null }),
    [hydrated, cookies.token],
  )

  const isLoggedIn =
    hydrated && !!cookies.token?.trim() && (!!claimName?.trim() || !!claimEmail?.trim())

  const homePath = useMemo(
    () => (hydrated ? privateHomePathForToken(cookies.token) : '/home'),
    [hydrated, cookies.token],
  )

  const displayName =
    claimName?.trim() ||
    (claimEmail?.includes('@') ? claimEmail.split('@')[0] : claimEmail)?.trim() ||
    'Usuário'

  const initials = hydrated ? initialsFromName(claimName || displayName) : '?'

  return { hydrated, isLoggedIn, homePath, displayName, initials }
}
