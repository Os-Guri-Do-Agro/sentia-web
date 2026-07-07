'use client'

import { useRouter, usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'
import {
  questionarioIdFromRelatorioPath,
  relatorioAbaAtivaFromPath,
  relatorioAbaHref,
  RELATORIO_ABA_LABEL,
  type RelatorioAbaId,
} from '@/app/(private)/relatorio/relatorioPaths'

const ABAS: { id: RelatorioAbaId; label: string }[] = [
  { id: 'laudo', label: RELATORIO_ABA_LABEL.laudo },
  { id: 'planos', label: RELATORIO_ABA_LABEL.planos },
  { id: 'insights', label: RELATORIO_ABA_LABEL.insights },
]

export default function LaudoRelatorioHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const abaAtiva = relatorioAbaAtivaFromPath(pathname)
  const questionarioId = questionarioIdFromRelatorioPath(pathname)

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
              disabled={!questionarioId}
              onClick={() => {
                if (!questionarioId) return
                router.push(relatorioAbaHref(questionarioId, aba.id))
              }}
              className="rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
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
