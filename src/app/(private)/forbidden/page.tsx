'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { useCookies } from 'react-cookie'
import { privateHomePathForToken } from '@/app/service/auth'

export default function ForbiddenPage() {
  const [cookies] = useCookies(['token'])
  const homeHref = useMemo(() => privateHomePathForToken(cookies.token), [cookies.token])

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-white px-6">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold text-black">Acesso negado</h1>
        <p className="mt-3 text-sm text-neutral-600">
          Seu perfil atual não possui permissão para acessar esta página.
        </p>
        <Link
          href={homeHref}
          className="mt-6 inline-flex rounded-md bg-black px-4 py-2 text-sm font-semibold text-white"
        >
          Ir para o início
        </Link>
      </div>
    </div>
  )
}
