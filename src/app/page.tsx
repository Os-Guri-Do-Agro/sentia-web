'use client'

import Link from "next/link";
import { colors } from '@/app/colors'
import SectionHero from '@/app/components/landing/sectionHero'
import SectionPricing from '@/app/components/landing/sectionPricing'
import SectionSobre from '@/app/components/landing/sectionSobre'
import SectionSolucoes from '@/app/components/landing/sectionSolucoes'
import SectionSuporte from '@/app/components/landing/sectionSuporte'
import Image from 'next/image'
import type { ComponentType } from 'react'
import { useState } from 'react'

type LandingViewId = 'hero' | 'sobre' | 'solucoes' | 'pricing' | 'suporte'

type NavSectionId = Exclude<LandingViewId, 'hero'>

const VIEW_BY_NAV: Record<NavSectionId, ComponentType> = {
  sobre: SectionSobre,
  solucoes: SectionSolucoes,
  pricing: SectionPricing,
  suporte: SectionSuporte,
}

function IconInstagram({ className }: { className?: string }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M9.99467 4H22.0067C25.316 4 28 6.68267 28 9.99467V22.0067C28 25.316 25.3173 28 22.0053 28H9.99467C6.684 28 4 25.3173 4 22.0053V9.99467C4 6.684 6.68267 4 9.99467 4V4Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M22.5986 8.95055C22.3506 8.95189 22.1493 9.15322 22.1493 9.40122C22.1493 9.64922 22.3519 9.85055 22.5999 9.85055C22.8479 9.85055 23.0493 9.64922 23.0493 9.40122C23.0506 9.15189 22.8479 8.95055 22.5986 8.95055" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M19.3943 12.6058C21.2688 14.4804 21.2688 17.5195 19.3943 19.3941C17.5198 21.2686 14.4806 21.2686 12.6061 19.3941C10.7316 17.5195 10.7316 14.4804 12.6061 12.6058C14.4806 10.7313 17.5198 10.7313 19.3943 12.6058" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>

  )
}

function IconLinkedIn({ className }: { className?: string }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.5319 14.0986V20.644" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M15.8936 20.644V16.8253C15.8936 15.3186 17.1136 14.0986 18.6202 14.0986V14.0986C20.1269 14.0986 21.3469 15.3186 21.3469 16.8253V20.644" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M11.5291 10.1441C11.3784 10.1441 11.2558 10.2667 11.2571 10.4174C11.2571 10.5681 11.3798 10.6907 11.5304 10.6907C11.6811 10.6907 11.8038 10.5681 11.8038 10.4174C11.8024 10.2654 11.6798 10.1441 11.5291 10.1441" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M25.428 6.57199C30.6347 11.7787 30.6347 20.2213 25.428 25.428C20.2213 30.6347 11.7787 30.6347 6.57199 25.428C1.36533 20.2213 1.36533 11.7787 6.57199 6.57199C11.7787 1.36533 20.2213 1.36533 25.428 6.57199" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>

  )
}

export default function Beta() {

  const [activeView, setActiveView] = useState<LandingViewId>('hero')

  const secoes: { id: NavSectionId; label: string }[] = [
    { id: 'sobre', label: 'Sobre' },
    { id: 'solucoes', label: 'Soluções' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'suporte', label: 'Suporte' },
  ]

  const navActiveUnderline = "relative inline-block pb-1 after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-[calc(100%+1.3rem)] after:-translate-x-1/2 after:bg-black after:content-['']"

  const ActiveSectionView = activeView === 'hero' ? SectionHero : VIEW_BY_NAV[activeView]

  return (
    <div
      className="relative flex h-screen w-full flex-col overflow-x-hidden"
      style={{ backgroundColor: colors.grayBackground }}
    >
      <header className="relative z-50 w-full shrink-0" style={{ backgroundColor: colors.white }}>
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
              onClick={() => setActiveView('hero')}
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
            {secoes.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeView === id}
                className={`inline-block shrink-0 cursor-pointer border-0 bg-transparent p-0 text-sm font-normal text-black sm:text-base ${activeView === id ? navActiveUnderline : 'pb-1'}`}
                onClick={() => setActiveView(id)}
              >
                {label}
              </button>
            ))}

          </nav>

          <div className="flex min-w-0 shrink-0 items-center justify-end gap-2 justify-self-end">
            <Link
              href="/login"
              className="text-sm font-normal whitespace-nowrap border border-black rounded-[10px] px-4 py-2 sm:text-base"
              style={{ color: colors.black }}
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="inline-flex items-center justify-center rounded-[10px] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: colors.black }}
            >
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <img
        src="/smile.png"
        alt=""
        width={550}
        height={550}
        className="pointer-events-none fixed bottom-0 right-0 z-8 h-auto w-[min(105vw,48rem)] max-w-none translate-x-[18%] translate-y-[18%] select-none sm:w-[min(100vw,56rem)]"
      />

      <div
        id={activeView === 'hero' ? 'inicio' : activeView}
        className={`relative z-10 flex min-h-0 flex-1 flex-col items-center gap-5 overflow-y-auto scroll-mt-[72px] px-8 pb-3 pt-2 ${activeView === 'hero' ? 'justify-center' : 'justify-start'}`}
      >
        <ActiveSectionView />
      </div>

      {activeView == 'hero' && (
        <footer className="fixed bottom-2 z-20 w-full shrink-0 overflow-hidden bg-transparent">
          <div
            className="pointer-events-none absolute inset-0 "
            aria-hidden
          />
          <div className="relative z-20 mx-auto flex w-full max-w-screen-2xl flex-col items-center">
            <div className="flex items-center gap-6 text-white">
              <a
                href="https://www.instagram.com/sentia.health/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-opacity hover:opacity-80"
                aria-label="Instagram"
              >
                <IconInstagram className="h-7 w-7" />
              </a>
              <a
                href="https://www.linkedin.com/company/wearesentia"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-opacity hover:opacity-80"
                aria-label="LinkedIn"
              >
                <IconLinkedIn className="h-7 w-7" />
              </a>
            </div>
            <p className="mt-2 max-w-3xl text-center text-sm leading-relaxed text-white sm:text-base">
              Copyright ©2026 Sentia | CNPJ 62.883.126/0001-09 | T&amp;C{' '}
              <Link href="/policy" className="underline underline-offset-2 transition-opacity hover:opacity-80">
                aqui
              </Link>
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
