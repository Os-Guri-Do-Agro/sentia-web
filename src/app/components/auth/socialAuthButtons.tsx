'use client'

import { useState } from 'react'
import { colors } from '@/app/colors'
import { supabase } from '@/app/service/supabaseClient'
import {
  OAUTH_NEXT_COOKIE_NAME,
  safePostLoginPathFromSearch,
} from '@/app/service/postLoginRedirect'

export function SocialAuthButtons() {
  const [loadingGoogle, setLoadingGoogle] = useState(false)
  const buttonClass =
    'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-black bg-white px-4 text-sm font-medium transition-[background-color,box-shadow,border-color] duration-200 ease-out hover:border-neutral-800 hover:bg-neutral-100 hover:shadow-sm active:bg-neutral-200'

  async function handleGoogleLogin() {
    if (loadingGoogle) return
    setLoadingGoogle(true)
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve())
    })
    const afterLogin = safePostLoginPathFromSearch(window.location.search)
    // Evita query em redirect_to (Supabase pode rejeitar e cair no Site URL).
    if (typeof document !== 'undefined') {
      if (afterLogin) {
        document.cookie = `${OAUTH_NEXT_COOKIE_NAME}=${encodeURIComponent(afterLogin)}; Path=/; Max-Age=600; SameSite=Lax`
      } else {
        document.cookie = `${OAUTH_NEXT_COOKIE_NAME}=; Path=/; Max-Age=0`
      }
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        skipBrowserRedirect: true,
        // para ser necessário selecionar a conta a cada login
        // queryParams: {
        //   prompt: 'select_account',
        // },
      },
    })

    if (error || !data?.url) {
      setLoadingGoogle(false)
      return
    }
    
    window.location.assign(data.url)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <button
        type="button"
        className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-70`}
        style={{ color: colors.black }}
        onClick={handleGoogleLogin}
        disabled={loadingGoogle}
      >
        {loadingGoogle ? 'Carregando...' : 'Continue com o Google'}
        <img src="/logoGoogle.png" alt="Google" className="w-8 h-8" />
      </button>
    </div>
  )
}
