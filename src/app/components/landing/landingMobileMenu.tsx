'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect } from 'react'
import { ArrowLeft, Menu } from 'lucide-react'
import { Avatar } from '@heroui/react'
import { colors } from '@/app/colors'
import { useLandingSession } from '@/app/components/landing/useLandingSession'
import { IconeHome } from '@/icons/icons'

type NavItem =
  | { kind?: 'section'; id: string; label: string }
  | { kind: 'link'; href: string; label: string }

type LandingMobileMenuProps = {
  open: boolean
  onOpen: () => void
  onClose: () => void
  navItems: NavItem[]
  activeView: string
  blogPending?: boolean
  onNavigate: (id: string) => void
  onBlogNavigate?: () => void
}

export default function LandingMobileMenu({
  open,
  onOpen,
  onClose,
  navItems,
  activeView,
  blogPending = false,
  onNavigate,
  onBlogNavigate,
}: LandingMobileMenuProps) {
  const { isLoggedIn, homePath, displayName, initials } = useLandingSession()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <>
      {!open && (
        <button
          type="button"
          className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-2 md:hidden"
          style={{ color: colors.black }}
          onClick={onOpen}
          aria-label="Abrir menu"
          aria-expanded={false}
        >
          <Menu size={28} strokeWidth={2.25} aria-hidden />
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[60] flex flex-col md:hidden"
          style={{ backgroundColor: colors.white }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <header
            className="flex h-[72px] w-full shrink-0 items-center justify-between px-5"
            style={{ backgroundColor: colors.white }}
          >
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-base font-normal"
              style={{ color: colors.black }}
              onClick={onClose}
              aria-label="Voltar"
            >
              <ArrowLeft size={22} aria-hidden />
              Voltar
            </button>

            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0"
              onClick={() => {
                onNavigate('hero')
                onClose()
              }}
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
          </header>

          <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-6 pb-10 pt-4">
            {isLoggedIn ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Avatar size="sm" className="shrink-0">
                    <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
                      {initials}
                    </Avatar.Fallback>
                  </Avatar>
                  <span
                    className="truncate text-base font-semibold"
                    style={{ color: colors.black }}
                    title={displayName}
                  >
                    {displayName}
                  </span>
                </div>
                <Link
                  href={homePath}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-3 text-base font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: colors.black }}
                  onClick={onClose}
                >
                  <IconeHome className="size-5 shrink-0" aria-hidden />
                  Minha conta
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center rounded-[10px] border border-black px-4 py-3 text-center text-base font-normal transition-opacity hover:opacity-80"
                  style={{ color: colors.black }}
                  onClick={onClose}
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="inline-flex w-full items-center justify-center rounded-[10px] px-4 py-3 text-center text-base font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: colors.black }}
                  onClick={onClose}
                >
                  Criar conta
                </Link>
              </div>
            )}

            <nav className="flex flex-col gap-6" aria-label="Principal">
              {navItems.map((item) =>
                item.kind === 'link' ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-left text-xl font-bold"
                    style={{
                      color: colors.black,
                      textDecoration: blogPending ? 'underline' : undefined,
                      textUnderlineOffset: blogPending ? '6px' : undefined,
                    }}
                    onClick={() => {
                      onBlogNavigate?.()
                      onClose()
                    }}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={activeView === item.id}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left text-xl font-bold"
                    style={{ color: colors.black }}
                    onClick={() => {
                      onNavigate(item.id)
                      onClose()
                    }}
                  >
                    {item.label}
                  </button>
                ),
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
