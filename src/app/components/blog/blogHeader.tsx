import Image from 'next/image'
import Link from 'next/link'
import LandingHeaderAuth from '@/app/components/landing/landingHeaderAuth'
import { colors } from '@/app/colors'

const NAV = [
  { href: '/?aba=sobre', label: 'Sobre' },
  { href: '/?aba=solucoes', label: 'Soluções' },
  { href: '/?aba=pricing', label: 'Pricing' },
  { href: '/?aba=contato', label: 'Contato' },
  { href: '/blog', label: 'Blog', active: true },
] as const

export function BlogHeader() {
  return (
    <header
      className="relative z-50 w-full shrink-0 border-b border-neutral-200"
      style={{ backgroundColor: colors.white }}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-screen-2xl items-center justify-between gap-x-3 px-5 sm:px-8 md:grid md:px-14 lg:px-16 xl:px-20 2xl:px-28"
        style={{ gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)' }}
      >
        <div className="min-w-0 justify-self-start">
          <Link href="/" aria-label="Sentia — início">
            <Image
              src="/logoSentiaBlack.png"
              alt="Sentia"
              width={150}
              height={48}
              className="w-[90px] object-contain"
              priority
            />
          </Link>
        </div>

        <nav
          className="mx-auto hidden max-w-none flex-wrap items-center justify-center gap-8 md:flex"
          aria-label="Principal"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-block shrink-0 text-sm font-semibold text-black sm:text-base ${
                'active' in item && item.active
                  ? "relative pb-1 after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-[calc(100%+1.3rem)] after:-translate-x-1/2 after:bg-black after:content-['']"
                  : 'pb-1'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden min-w-0 shrink-0 items-center justify-end justify-self-end md:flex">
          <LandingHeaderAuth />
        </div>
      </div>
    </header>
  )
}
