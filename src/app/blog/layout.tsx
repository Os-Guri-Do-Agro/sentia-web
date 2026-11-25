import { BlogHeader } from '@/app/components/blog/blogHeader'
import { IconInstagram, IconLinkedIn } from '@/icons/icons'
import { colors } from '@/app/colors'

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: colors.white }}>
      <BlogHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-5 pt-3 sm:px-6 md:px-8">
        {children}
      </main>
      <footer className="mt-auto px-5 py-8 text-center">
        <div className="mb-4 flex items-center justify-center gap-5">
          <a
            href="https://www.instagram.com/sentia.health/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            style={{ color: colors.black }}
          >
            <IconInstagram className="h-6 w-6" />
          </a>
          <a
            href="https://www.linkedin.com/company/sentia/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            style={{ color: colors.black }}
          >
            <IconLinkedIn className="h-6 w-6" />
          </a>
        </div>
        <p className="text-xs" style={{ color: colors.black }}>
          Copyright © {new Date().getFullYear()} Sentia | CNPJ 62.883.126/0001-09
        </p>
      </footer>
    </div>
  )
}
