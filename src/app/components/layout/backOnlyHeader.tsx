'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'

export default function BackOnlyHeader() {
  const router = useRouter()

  return (
    <header
      className="flex h-16 shrink-0 items-center border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="inline-flex cursor-pointer items-center rounded-md p-1 gap-4 hover:opacity-80"
        style={{ color: colors.black }}
        onClick={() => router.back()}
        aria-label="Voltar"
      >
        <ArrowLeft size={22} aria-hidden /> Voltar
      </button>
    </header>
  )
}
