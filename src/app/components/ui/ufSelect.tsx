'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil } from 'lucide-react'
import { colors } from '@/app/colors'
import { NOMES_UF, UFS, ufBrasilValida, type UfBrasil } from '@/utils/brasilUfs'

const POPOVER_WIDTH = 320
const VIEWPORT_MARGIN = 8
const GAP_ABAIXO_TRIGGER = 8

export type UfSelectProps = {
  id: string
  label: string
  value: string
  onChange: (uf: UfBrasil) => void
  erro?: string | null
  className?: string
}

type PopoverPos = { top: number; left: number }

function calcularPosicaoPopover(trigger: HTMLElement): PopoverPos {
  const rect = trigger.getBoundingClientRect()
  let left = rect.left
  if (left + POPOVER_WIDTH > window.innerWidth - VIEWPORT_MARGIN) {
    left = Math.max(VIEWPORT_MARGIN, window.innerWidth - POPOVER_WIDTH - VIEWPORT_MARGIN)
  }
  return {
    top: rect.bottom + GAP_ABAIXO_TRIGGER,
    left,
  }
}

export default function UfSelect({ id, label, value, onChange, erro, className }: UfSelectProps) {
  const [aberto, setAberto] = useState(false)
  const [montado, setMontado] = useState(false)
  const [popoverPos, setPopoverPos] = useState<PopoverPos | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const comErro = Boolean(erro)
  const erroId = `${id}-erro`
  const listboxId = `${id}-listbox`

  useEffect(() => {
    setMontado(true)
  }, [])

  useLayoutEffect(() => {
    if (!aberto || !triggerRef.current) {
      setPopoverPos(null)
      return
    }

    const atualizarPosicao = () => {
      if (triggerRef.current) {
        setPopoverPos(calcularPosicaoPopover(triggerRef.current))
      }
    }

    atualizarPosicao()
    window.addEventListener('resize', atualizarPosicao)
    window.addEventListener('scroll', atualizarPosicao, true)

    return () => {
      window.removeEventListener('resize', atualizarPosicao)
      window.removeEventListener('scroll', atualizarPosicao, true)
    }
  }, [aberto])

  useEffect(() => {
    if (!aberto) return

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (containerRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return
      }
      setAberto(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [aberto])

  const selecionar = (uf: UfBrasil) => {
    onChange(uf)
    setAberto(false)
  }

  const rotuloSelecionado = ufBrasilValida(value) ? `${value} - ${NOMES_UF[value]}` : ''

  const popover =
    aberto && popoverPos && montado ? (
      <div
        ref={popoverRef}
        id={listboxId}
        role="listbox"
        aria-label="Selecione UF"
        className="fixed z-[200] rounded-xl border border-neutral-200 bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
        style={{
          top: popoverPos.top,
          left: popoverPos.left,
          width: POPOVER_WIDTH,
        }}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-tight" style={{ color: colors.black }}>
            Selecione UF
          </h3>
          <button
            type="button"
            onClick={() => setAberto(false)}
            className="shrink-0 cursor-pointer text-sm transition-opacity hover:opacity-80"
            style={{ color: colors.grayMuted }}
          >
            Fechar
          </button>
        </div>
        <div className="max-h-60 overflow-y-auto overscroll-y-contain pr-1">
          <div className="flex flex-col gap-2.5 py-1" role="presentation">
            {UFS.map((uf) => {
              const selected = value === uf
              const radioId = `${id}-${uf}`
              return (
                <label
                  key={uf}
                  htmlFor={radioId}
                  role="option"
                  aria-selected={selected}
                  className="flex cursor-pointer items-center gap-2.5 text-sm leading-snug"
                  style={{ color: selected ? colors.blue : colors.grayText }}
                >
                  <input
                    id={radioId}
                    type="radio"
                    name={`${id}-opcao`}
                    value={uf}
                    checked={selected}
                    onChange={() => selecionar(uf)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={[
                      'flex size-4 shrink-0 items-center justify-center rounded-full border',
                      selected ? 'border-[#306ED0]' : 'border-gray-300',
                    ].join(' ')}
                  >
                    {selected ? <span className="size-2 rounded-full bg-[#306ED0]" /> : null}
                  </span>
                  <span className="min-w-0 whitespace-nowrap">
                    {uf} - {NOMES_UF[uf]}
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      </div>
    ) : null

  return (
    <div ref={containerRef} className={className ?? 'relative min-w-0'}>
      <label
        htmlFor={id}
        className="mb-1 block cursor-pointer text-sm font-medium"
        style={{ color: colors.black }}
      >
        {label}
      </label>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        onClick={() => setAberto((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={listboxId}
        aria-invalid={comErro}
        aria-describedby={comErro ? erroId : undefined}
        className={`relative flex w-full cursor-pointer items-center rounded-lg border bg-white py-2.5 pl-3 pr-10 text-left text-sm outline-none transition-shadow focus:ring-2 ${comErro
            ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
            : 'border-neutral-200 focus:border-neutral-300 focus:ring-neutral-100'
          }`}
        style={{ color: value ? colors.black : colors.grayMuted }}
      >
        <span className="truncate">{rotuloSelecionado || 'UF'}</span>
        <Pencil
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          aria-hidden
        />
      </button>

      {montado && popover ? createPortal(popover, document.body) : null}

      {erro ? (
        <p id={erroId} className="mt-1 text-xs text-red-600" role="alert">
          {erro}
        </p>
      ) : null}
    </div>
  )
}
