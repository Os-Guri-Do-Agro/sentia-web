'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useCookies } from 'react-cookie'
import {
  ADMIN_HOME_PATH,
  FORBIDDEN_PATH,
  USER_DEFAULT_PATH,
  isAdminRoute,
  isAdminToken,
  isUserHomeRoute,
} from '@/app/service/auth'

export default function PrivateRoleGuard() {
  const pathname = usePathname()
  const router = useRouter()
  const [cookies] = useCookies(['token'])

  useEffect(() => {
    if (!pathname || !isAdminRoute(pathname)) return
    if (isAdminToken(cookies.token)) return
    router.replace(FORBIDDEN_PATH)
  }, [pathname, cookies.token, router])

  useEffect(() => {
    if (!pathname || pathname !== ADMIN_HOME_PATH) return
    if (isAdminToken(cookies.token)) return
    router.replace(USER_DEFAULT_PATH)
  }, [pathname, cookies.token, router])

  useEffect(() => {
    if (!pathname || !isUserHomeRoute(pathname)) return
    if (!isAdminToken(cookies.token)) return
    router.replace(ADMIN_HOME_PATH)
  }, [pathname, cookies.token, router])

  return null
}
