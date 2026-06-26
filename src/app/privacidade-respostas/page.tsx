'use client'

import PrivacidadeRespostasContent from '@/app/components/questionario/privacidadeRespostasContent'
import { colors } from '@/app/colors'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

const headerShell = 'mx-auto w-full px-6 sm:px-10 lg:px-16'
const contentShell = 'mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-16'

export default function PrivacidadeRespostasPage() {
  const router = useRouter()

  return (
    <div className="min-h-dvh bg-white">
      <header className="sticky top-0 z-10 border-b border-neutral-200/80 bg-white">
        <div className={`grid h-14 grid-cols-[1fr_auto_1fr] items-center sm:h-16 ${headerShell}`}>
          <button
            type="button"
            onClick={() => router.back()}
            className="justify-self-start flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-70"
            style={{ color: colors.black }}
          >
            <ArrowLeft className="size-[22px] shrink-0" strokeWidth={2} aria-hidden />
            Voltar
          </button>
          <span className="flex justify-center">
            <Image
              src="/logoSentiaBlack.png"
              alt="Sentia"
              width={150}
              height={48}
              className="h-7 w-[75px] object-contain"
              priority
            />
          </span>
          <span className="justify-self-end" aria-hidden />
        </div>
      </header>

      <main className={`py-4 sm:py-6 ${contentShell}`}>
        <PrivacidadeRespostasContent />
      </main>
    </div>
  )
}
