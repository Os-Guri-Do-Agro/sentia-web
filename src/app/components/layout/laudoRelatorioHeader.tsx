'use client'

import { useRouter, usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'

const ABAS = [
  { id: 'laudo', label: 'Laudo NR-1' },
  { id: 'planos', label: 'Planos de ação' },
  { id: 'insights', label: 'Insights Relatório' },
] as const

function abaAtivaFromPath(pathname: string | null): (typeof ABAS)[number]['id'] {
  if (!pathname) return 'laudo'
  if (pathname.includes('/em-breve/planos')) return 'planos'
  if (pathname.includes('/em-breve/insights')) return 'insights'
  return 'laudo'
}

export default function LaudoRelatorioHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const abaAtiva = abaAtivaFromPath(pathname)

  return (
    <header
      className="grid h-16 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-neutral-100 px-5"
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

      <nav className="col-start-2 flex flex-wrap items-center justify-center gap-2">
        {ABAS.map((aba) => {
          const ativa = abaAtiva === aba.id
          return (
            <button
              key={aba.id}
              type="button"
              onClick={() => {
                if (aba.id === 'laudo') router.push('/relatorio/laudo')
                else if (aba.id === 'planos') router.push('/relatorio/laudo/em-breve/planos')
                else router.push('/relatorio/laudo/em-breve/insights')
              }}
              className="rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors hover:cursor-pointer"
              style={
                ativa
                  ? { backgroundColor: colors.blueButton, color: colors.white }
                  : {
                      backgroundColor: colors.white,
                      color: colors.black,
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: colors.grayLight,
                    }
              }
            >
              {aba.label}
            </button>
          )
        })}
      </nav>

      <div className="justify-self-end">
        <UserProfileDropdown />
      </div>
    </header>
  )
}
