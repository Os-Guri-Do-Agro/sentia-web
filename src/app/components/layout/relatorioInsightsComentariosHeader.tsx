'use client'

import { useRouter, usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'
import {
  questionarioIdFromRelatorioPath,
  relatorioAbaHref,
} from '@/app/(private)/relatorio/relatorioPaths'

export default function RelatorioInsightsComentariosHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const questionarioId = questionarioIdFromRelatorioPath(pathname)

  const voltarHref = questionarioId
    ? relatorioAbaHref(questionarioId, 'insights')
    : '/home'

  return (
    <header
      className="flex h-16 shrink-0 items-center border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-2 rounded-md py-1 pl-1 text-[18px] font-medium hover:opacity-80"
        style={{ color: colors.grayText }}
        onClick={() => router.push(voltarHref)}
        aria-label="Voltar para insights"
      >
        <ArrowLeft size={20} aria-hidden />
        Voltar
      </button>
    </header>
  )
}
