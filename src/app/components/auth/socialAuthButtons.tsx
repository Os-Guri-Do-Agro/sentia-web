import { colors } from '@/app/colors'
import { AppleIcon, GoogleIcon } from '@/app/components/auth/socialAuthIcons'

export function SocialAuthButtons() {
  const buttonClass =
    'flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-black bg-white px-4 text-sm font-medium transition-colors hover:bg-neutral-50'

  return (
    <div className="flex w-full flex-col gap-3">
      <button type="button" className={buttonClass} style={{ color: colors.black }}>
        Continue com a Apple
        <AppleIcon className="size-8 shrink-0" />
      </button>
      <button type="button" className={buttonClass} style={{ color: colors.black }}>
        Continue com o Google
        <GoogleIcon className="size-6 shrink-0" />
      </button>
    </div>
  )
}
