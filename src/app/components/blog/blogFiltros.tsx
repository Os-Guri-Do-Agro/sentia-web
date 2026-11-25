'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { Search } from 'lucide-react'
import RadioPopoverSelect from '@/app/components/ui/radioPopoverSelect'
import { colors } from '@/app/colors'

const ORDENAR_OPCOES = [
  { value: 'recentes', label: 'Mais recentes' },
  { value: 'antigos', label: 'Mais antigas' },
]

const DEBOUNCE_MS = 400

const selectTriggerClass =
  'inline-flex h-10 min-w-[10.5rem] cursor-pointer items-center justify-between gap-2 rounded-[8px] border border-neutral-200 bg-white py-2 pl-3 pr-10 text-left text-sm font-medium text-black outline-none transition-shadow focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

type Props = {
  basePath: string
  q?: string
  /** Ausente = placeholder; com valor o radio fica marcado */
  ordenar?: 'recentes' | 'antigos'
  onPendingChange?: (pending: boolean) => void
}

export function BlogFiltros({ basePath, q = '', ordenar, onPendingChange }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [palavra, setPalavra] = useState(q)

  useEffect(() => {
    setPalavra(q)
  }, [q])

  useEffect(() => {
    onPendingChange?.(isPending)
  }, [isPending, onPendingChange])

  function navegar(next: { q?: string; ordenar?: string }) {
    const params = new URLSearchParams()
    const qFinal = next.q !== undefined ? next.q : palavra
    if (qFinal.trim()) params.set('q', qFinal.trim())

    if (next.ordenar === 'recentes' || next.ordenar === 'antigos') {
      params.set('ordenar', next.ordenar)
    } else if (ordenar === 'recentes' || ordenar === 'antigos') {
      params.set('ordenar', ordenar)
    }

    const qs = params.toString()
    const href = qs ? `${basePath}?${qs}` : basePath
    startTransition(() => {
      router.push(href)
    })
  }

  useEffect(() => {
    if (palavra.trim() === q.trim()) return

    const timer = window.setTimeout(() => {
      navegar({ q: palavra })
    }, DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só reage à digitação
  }, [palavra])

  return (
    <form
      className="flex flex-wrap items-center gap-2"
      aria-busy={isPending || undefined}
      onSubmit={(e) => {
        e.preventDefault()
        navegar({ q: palavra })
      }}
    >
      <label className="relative min-w-[180px] flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
          style={{ color: colors.grayMuted }}
          aria-hidden
        />
        <input
          name="q"
          value={palavra}
          onChange={(e) => setPalavra(e.target.value)}
          placeholder="Palavra chave"
          className="h-10 w-full rounded-full border-0 py-2 pl-10 pr-4 text-sm font-medium outline-none placeholder:text-[#9ca3af] focus:outline-none focus:ring-0"
          style={{ backgroundColor: '#F4F4F4', color: colors.black }}
        />
      </label>

      <RadioPopoverSelect
        id="blog-ordenar"
        label="Ordenar por data"
        hideLabel
        triggerIcon="chevron"
        className="relative w-auto"
        value={ordenar ?? ''}
        onChange={(value) => navegar({ ordenar: value || 'recentes' })}
        options={ORDENAR_OPCOES}
        placeholder="Ordenar por data"
        popoverTitle="Ordenar por data"
        triggerClassName={selectTriggerClass}
      />
    </form>
  )
}
