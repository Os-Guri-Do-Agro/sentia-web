'use client'

import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { colors } from '@/app/colors'
import { BlogNavLoading } from '@/app/components/blog/blogNavLoading'
import SectionHero from '@/app/components/landing/sectionHero'
import SectionPricing from '@/app/components/landing/sectionPricing'
import SectionSobre from '@/app/components/landing/sectionSobre'
import SectionSolucoes from '@/app/components/landing/sectionSolucoes'
import SectionSuporte from '@/app/components/landing/sectionSuporte'
import LandingHeaderAuth from '@/app/components/landing/landingHeaderAuth'
import LandingMobileMenu from '@/app/components/landing/landingMobileMenu'
import DevBadge from '@/app/components/ui/devBadge'
import { IconInstagram, IconLinkedIn } from '@/icons/icons'

type LandingViewId = 'hero' | 'sobre' | 'solucoes' | 'pricing' | 'contato'

type NavSectionId = Exclude<LandingViewId, 'hero'>

const NAV_SECTIONS: { id: NavSectionId; label: string }[] = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'solucoes', label: 'Soluções' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'contato', label: 'Contato' },
]

const NAV_ITEMS: Array<
  | { kind: 'section'; id: NavSectionId; label: string }
  | { kind: 'link'; href: string; label: string }
> = [
  ...NAV_SECTIONS.map((s) => ({ kind: 'section' as const, ...s })),
  { kind: 'link', href: '/blog', label: 'Blog' },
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [blogPending, setBlogPending] = useState(false)

  const goToView = (view: LandingViewId) => {
    if (blogPending) return
    if (view === activeView) return
    router.push(landingHref(view))
  }

  useEffect(() => {
    if (!mobileMenuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileMenuOpen])

  const navActiveUnderline =
    "relative inline-block pb-1 after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-[calc(100%+1.3rem)] after:-translate-x-1/2 after:bg-black after:content-['']"

  const pageBackground =
    blogPending || activeView === 'contato' ? colors.white : colors.grayBackground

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
          className="mx-auto flex h-[72px] w-full max-w-screen-2xl items-center justify-between gap-x-3 px-5 sm:px-8 md:grid md:px-14 lg:px-16 xl:px-20 2xl:px-28"
          style={{
            gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2 justify-self-start">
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
            <DevBadge />
          </div>

          <nav
            className="mx-auto hidden max-w-none flex-wrap items-center justify-center gap-8 md:flex"
            aria-label="Principal"
          >
            {NAV_ITEMS.map((item) =>
              item.kind === 'link' ? (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  onClick={() => setBlogPending(true)}
                  className={`inline-block shrink-0 text-sm font-semibold text-black sm:text-base ${
                    blogPending ? navActiveUnderline : 'pb-1'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={!blogPending && activeView === item.id}
                  className={`inline-block shrink-0 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-black sm:text-base ${
                    !blogPending && activeView === item.id ? navActiveUnderline : 'pb-1'
                  }`}
                  onClick={() => goToView(item.id)}
                >
                  {item.label}
                </button>
              ),
            )}
          </nav>

          <div className="flex min-w-0 shrink-0 items-center justify-end justify-self-end">
            <div className="hidden md:block">
              <LandingHeaderAuth />
            </div>
            <LandingMobileMenu
              open={mobileMenuOpen}
              onOpen={() => setMobileMenuOpen(true)}
              onClose={() => setMobileMenuOpen(false)}
              navItems={NAV_ITEMS}
              activeView={activeView}
              blogPending={blogPending}
              onNavigate={(id) => goToView(id as LandingViewId)}
              onBlogNavigate={() => setBlogPending(true)}
            />
          </div>
        </div>
      </header>

      {!blogPending ? (
        <img
          src="/smile.png"
          alt=""
          width={280}
          height={280}
          className="pointer-events-none fixed bottom-0 right-0 z-8 h-auto w-[min(68vw,32rem)] max-w-none translate-x-[18%] translate-y-[18%] select-none sm:w-[min(88vw,46rem)]"
        />
      ) : null}

      <div
        id={activeView === 'hero' ? 'inicio' : activeView}
        className={`relative z-10 flex min-h-0 flex-1 flex-col items-stretch gap-5 scroll-mt-[72px] px-5 pb-3 pt-0 sm:items-center sm:px-8 ${
          blogPending
            ? 'justify-center'
            : activeView === 'hero'
              ? 'justify-center overflow-y-auto py-4 sm:overflow-visible sm:py-0 md:pb-28'
              : activeView === 'contato'
                ? 'justify-center'
                : activeView === 'pricing'
                  ? 'justify-start overflow-y-auto pt-2 pb-6 sm:justify-center sm:overflow-visible sm:py-0'
                  : 'justify-start'
        }`}
        style={blogPending ? { backgroundColor: colors.white } : undefined}
      >
        {blogPending ? (
          <BlogNavLoading />
        ) : (
          <>
            {activeView === 'hero' && <SectionHero />}
            {activeView !== 'hero' && activeView !== 'contato' && (() => {
              const ActiveSectionView = VIEW_BY_NAV[activeView]
              return <ActiveSectionView />
            })()}
            {activeView === 'contato' && (
              <SectionSuporte onModalClose={() => goToView('hero')} />
            )}
          </>
        )}
      </div>

      {activeView === 'hero' && !blogPending && (
        <footer className="relative z-20 w-full shrink-0 bg-transparent px-4 pb-3 pt-1 md:fixed md:bottom-2 md:px-0 md:pb-0">
          <div className="relative z-20 mx-auto flex w-full max-w-screen-2xl flex-col items-center">
            <div className="flex items-center gap-5 text-white sm:gap-6">
              <a
                href="https://www.instagram.com/sentia.health/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white transition-opacity hover:opacity-80"
                aria-label="Instagram"
              >
                <IconInstagram className="h-6 w-6 sm:h-7 sm:w-7" />
              </a>
              <a
                href="https://www.linkedin.com/company/wearesentia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white transition-opacity hover:opacity-80"
                aria-label="LinkedIn"
              >
                <IconLinkedIn className="h-6 w-6 sm:h-7 sm:w-7" />
              </a>
            </div>
            <p className="mt-2 w-full max-w-sm text-center text-[11px] leading-snug text-white sm:max-w-3xl sm:text-base sm:leading-relaxed">
              <span className="whitespace-nowrap">
                Copyright ©{new Date().getFullYear()} Sentia
              </span>
              <span className="mx-1 hidden sm:inline">|</span>
              <br className="sm:hidden" />
              <span className="whitespace-nowrap">CNPJ 62.883.126/0001-09</span>
              <span className="mx-1">|</span>
              <span className="whitespace-nowrap">
                T&amp;C{' '}
                <Link href="/policy" className="underline underline-offset-2 transition-opacity hover:opacity-80">
                  aqui
                </Link>
              </span>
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
