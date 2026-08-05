'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { colors } from '@/app/colors'
import SectionHero from '@/app/components/landing/sectionHero'
import SectionPricing from '@/app/components/landing/sectionPricing'
import SectionSobre from '@/app/components/landing/sectionSobre'
import SectionSolucoes from '@/app/components/landing/sectionSolucoes'
import SectionSuporte from '@/app/components/landing/sectionSuporte'
import LandingHeaderAuth from '@/app/components/landing/landingHeaderAuth'
import { IconInstagram, IconLinkedIn } from '@/icons/icons'

type LandingViewId = 'hero' | 'sobre' | 'solucoes' | 'pricing' | 'contato'

type NavSectionId = Exclude<LandingViewId, 'hero'>

const NAV_SECTIONS: { id: NavSectionId; label: string }[] = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'solucoes', label: 'Soluções' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'contato', label: 'Contato' },
]

const VIEW_BY_NAV = {
  sobre: SectionSobre,
  solucoes: SectionSolucoes,
  pricing: SectionPricing,
} as const

function isNavSectionId(valor: string | null): valor is NavSectionId {
  return NAV_SECTIONS.some((secao) => secao.id === valor)
}

function resolveLandingView(abaParam: string | null): LandingViewId {
  return isNavSectionId(abaParam) ? abaParam : 'hero'
}

function landingHref(view: LandingViewId): string {
  return view === 'hero' ? '/' : `/?aba=${view}`
}

function BetaInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeView = resolveLandingView(searchParams.get('aba'))

  const goToView = (view: LandingViewId) => {
    if (view === activeView) return
    router.push(landingHref(view))
  }

  const navActiveUnderline =
    "relative inline-block pb-1 after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-[calc(100%+1.3rem)] after:-translate-x-1/2 after:bg-black after:content-['']"

  const pageBackground = activeView === 'contato' ? colors.white : colors.grayBackground

  return (
    <div
      className="relative flex h-screen w-full flex-col overflow-x-hidden overflow-y-auto"
      style={{ backgroundColor: pageBackground }}
    >
      <header
        className={`relative z-50 w-full shrink-0 ${activeView === 'contato' ? 'border-b border-neutral-200' : ''}`}
        style={{ backgroundColor: colors.white }}
      >
        <div
          className="mx-auto grid h-[72px] w-full max-w-screen-2xl items-center gap-x-3 px-8 sm:px-10 md:px-14 lg:px-16 xl:px-20 2xl:px-28"
          style={{
            gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)',
          }}
        >
          <div className="min-w-0 justify-self-start">
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0 text-left text-2xl font-bold sm:text-3xl"
              style={{ color: colors.black }}
              onClick={() => goToView('hero')}
              aria-label="Ir para início"
            >
              <Image
                src="/logoSentiaBlack.png"
                alt="Sentia"
                width={150}
                height={48}
                className="w-[90px] object-contain"
                priority
              />
            </button>
          </div>

          <nav
            className="mx-auto flex max-w-[calc(100vw-10rem)] flex-wrap items-center justify-center gap-8 sm:max-w-none"
            aria-label="Principal"
          >
            {NAV_SECTIONS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeView === id}
                className={`inline-block shrink-0 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-black sm:text-base ${activeView === id ? navActiveUnderline : 'pb-1'}`}
                onClick={() => goToView(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          <LandingHeaderAuth />
        </div>
      </header>

      <img
        src="/smile.png"
        alt=""
        width={280}
        height={280}
        className="pointer-events-none fixed bottom-0 right-0 z-8 h-auto w-[min(68vw,32rem)] max-w-none translate-x-[18%] translate-y-[18%] select-none sm:w-[min(88vw,46rem)]"
      />

      <div
        id={activeView === 'hero' ? 'inicio' : activeView}
        className={`relative z-10 flex min-h-0 flex-1 flex-col items-center gap-5 scroll-mt-[72px] px-8 pb-3 pt-0 ${activeView === 'hero' || activeView === 'pricing' || activeView === 'contato' ? 'justify-center' : 'justify-start'}`}
      >
        {activeView === 'hero' && <SectionHero />}
        {activeView !== 'hero' && activeView !== 'contato' && (() => {
          const ActiveSectionView = VIEW_BY_NAV[activeView]
          return <ActiveSectionView />
        })()}
        {activeView === 'contato' && (
          <SectionSuporte onModalClose={() => goToView('hero')} />
        )}
      </div>

      {activeView === 'hero' && (
        <footer className="fixed bottom-2 z-20 w-full shrink-0 overflow-hidden bg-transparent">
          <div className="pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative z-20 mx-auto flex w-full max-w-screen-2xl flex-col items-center">
            <div className="flex items-center gap-6 text-white">
              <a
                href="https://www.instagram.com/sentia.health/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white transition-opacity hover:opacity-80"
                aria-label="Instagram"
              >
                <IconInstagram className="h-7 w-7" />
              </a>
              <a
                href="https://www.linkedin.com/company/wearesentia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white transition-opacity hover:opacity-80"
                aria-label="LinkedIn"
              >
                <IconLinkedIn className="h-7 w-7" />
              </a>
            </div>
            <p className="mt-2 max-w-3xl text-center text-sm leading-relaxed text-white sm:text-base">
              Copyright ©{new Date().getFullYear()} Sentia | CNPJ 62.883.126/0001-09 | T&amp;C{' '}
              <Link href="/policy" className="underline underline-offset-2 transition-opacity hover:opacity-80">
                aqui
              </Link>
            </p>
          </div>
        </footer>
      )}
    </div>
  )
}

export default function Beta() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-full items-center justify-center" style={{ backgroundColor: colors.grayBackground }} />
      }
    >
      <BetaInner />
    </Suspense>
  )
}
