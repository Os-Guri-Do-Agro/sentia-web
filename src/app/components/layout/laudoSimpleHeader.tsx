'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'

export default function LaudoSimpleHeader() {
  const router = useRouter()

  return (
    <header
      className="grid h-16 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-neutral-100 px-5"
      style={{ backgroundColor: colors.white }}
    >
      <button
        type="button"
        className="justify-self-start inline-flex cursor-pointer items-center gap-2 rounded-md py-1 pl-1 text-[18px] font-medium hover:opacity-80"
        style={{ color: colors.grayText }}
        onClick={() => router.back()}
        aria-label="Voltar"
      >
        <ArrowLeft size={20} aria-hidden />
        Voltar
      </button>

      <div className="col-start-2 flex justify-center">
        <Image
          src="/logoSentiaBlack.png"
          alt="Sentia"
          width={120}
          height={40}
          className="h-9 w-auto object-contain"
          priority
        />
      </div>

      <span className="justify-self-end" aria-hidden />
    </header>
  )
}
