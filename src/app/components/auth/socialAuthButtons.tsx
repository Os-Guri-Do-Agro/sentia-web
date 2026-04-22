'use client'

import { colors } from '@/app/colors'
import { supabase } from '@/app/service/supabaseClient'

export function SocialAuthButtons() {
  const buttonClass =
    'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-black bg-white px-4 text-sm font-medium transition-[background-color,box-shadow,border-color] duration-200 ease-out hover:border-neutral-800 hover:bg-neutral-100 hover:shadow-sm active:bg-neutral-200'

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <button type="button" className={buttonClass} style={{ color: colors.black }} onClick={handleGoogleLogin}>
        Continue com o Google
        <img src="/logoGoogle.png" alt="Google" className="w-8 h-8" />
      </button>
    </div>
  )
}
