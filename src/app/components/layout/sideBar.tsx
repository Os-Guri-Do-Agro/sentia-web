'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BarChart3, Settings, LifeBuoy } from 'lucide-react'
import { colors } from '@/app/colors'

const menu = [
  { name: 'Home', href: '/home', icon: Home },
  { name: 'Relatórios', href: '/questionnaire/list', icon: BarChart3 },
  { name: 'Configurações', href: '/settings', icon: Settings },
  { name: 'Suporte', href: '/support', icon: LifeBuoy },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 w-64 flex flex-col justify-between border-r"
      style={{ backgroundColor: colors.white }}
    >

      <div>
        <div className="p-6">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-[0.5em] font-bold" style={{ backgroundColor: colors.purple, color: colors.white }}>
            SENTIA
          </div>
        </div>

        <nav className="space-y-1 px-3">
          {menu.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href

            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                  ${
                    active
                      ? 'bg-pink-100 text-pink-600'
                      : 'hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: active ? colors.pinkBg : undefined,
                    color: active ? colors.pinkText : colors.grayText
                  }}
                >
                  <Icon size={20} />
                  <span className="text-md font-bold">{item.name}</span>
                </div>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-6 text-xs flex items-center gap-2" style={{ color: colors.grayMuted }}>
        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px]" style={{ backgroundColor: colors.grayMuted, color: colors.white }}>
          mw
        </div>
        © 2025 Sentia
      </div>
    </aside>
  )
}