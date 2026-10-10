import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Canal de denúncias',
  description: 'Canal seguro para registrar e acompanhar denúncias.',
}

export default function DenunciaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white text-neutral-950" style={{ colorScheme: 'light' }}>
      {children}
    </div>
  )
}
