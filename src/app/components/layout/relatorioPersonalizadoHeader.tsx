'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'

/** Header Voltar + perfil — relatório do questionário personalizado (sem abas NR-1). */
export default function RelatorioPersonalizadoHeader() {
  const router = useRouter()

  return (
    <header
      className="grid h-16 shrink-0 grid-cols-[1fr_auto] items-center gap-3 border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="justify-self-start inline-flex cursor-pointer items-center gap-2 rounded-md py-1 pl-1 text-[18px] font-medium hover:opacity-80"
        style={{ color: colors.grayText }}
        onClick={() => router.push('/home')}
        aria-label="Voltar"
      >
        <ArrowLeft size={20} aria-hidden />
        Voltar
      </button>
      <div className="justify-self-end">
        <UserProfileDropdown />
      </div>
    </header>
  )
}
