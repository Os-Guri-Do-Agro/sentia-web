'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown, Pencil } from 'lucide-react'
import { colors } from '@/app/colors'

export type RadioPopoverSelectOption = {
  value: string
  label: string
}

export type RadioPopoverSelectProps = {
  id: string
  label: string
  obrigatorio?: boolean
  disabled?: boolean
  /** Esconde o rótulo visualmente (mantém acessível para leitores de tela). */
  hideLabel?: boolean
  /** Ícone do trigger: lápis (padrão) ou seta de select. */
  triggerIcon?: 'pencil' | 'chevron'
  value: string
  onChange: (value: string) => void
  onOpenChange?: (open: boolean) => void
  options: RadioPopoverSelectOption[]
  placeholder?: string
  popoverTitle: string
  popoverHint?: string
  triggerClassName?: string
  emptyMessage?: string
  erro?: string | null
  className?: string
}

const ESCUDO_MS = 400
const POPOVER_GAP_PX = 8

export default function RadioPopoverSelect({
  id,
  label,
  obrigatorio,
  disabled = false,
  hideLabel = false,
  triggerIcon = 'pencil',
  value,
  onChange,
  onOpenChange,
  options,
  placeholder = 'Selecione',
  popoverTitle,
  popoverHint,
  triggerClassName,
  emptyMessage = 'Nenhuma opção disponível.',
  erro,
  className,
}: RadioPopoverSelectProps) {
  const [aberto, setAberto] = useState(false)
  const [abreParaCima, setAbreParaCima] = useState(false)
  const [escudoAtivo, setEscudoAtivo] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const escudoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const listboxId = useId()
  const comErro = Boolean(erro)
  const erroId = `${id}-erro`

  /** Valor vazio usa o placeholder no trigger (ex.: "Tipo"), mesmo com opção "Todos". */
  const rotuloSelecionado = value
    ? (options.find((o) => o.value === value)?.label ?? '')
    : ''

  const atualizarAberto = (open: boolean) => {
    if (disabled) return
    setAberto(open)
    onOpenChange?.(open)
  }

  const ativarEscudoPointer = () => {
    setEscudoAtivo(true)
    if (escudoTimerRef.current) clearTimeout(escudoTimerRef.current)
    escudoTimerRef.current = setTimeout(() => {
      setEscudoAtivo(false)
      escudoTimerRef.current = null
    }, ESCUDO_MS)
  }

  useEffect(() => {
    return () => {
      if (escudoTimerRef.current) clearTimeout(escudoTimerRef.current)
    }
  }, [])

  useLayoutEffect(() => {
    if (!aberto) return

    const medirPosicao = () => {
      const trigger = triggerRef.current
      const popover = popoverRef.current
      if (!trigger || !popover) return

      const triggerRect = trigger.getBoundingClientRect()
      const popoverHeight = popover.offsetHeight
      const espacoAbaixo = window.innerHeight - triggerRect.bottom - POPOVER_GAP_PX
      const espacoAcima = triggerRect.top - POPOVER_GAP_PX

      setAbreParaCima(espacoAbaixo < popoverHeight && espacoAcima > espacoAbaixo)
    }

    medirPosicao()
    window.addEventListener('resize', medirPosicao)
    window.addEventListener('scroll', medirPosicao, true)
    return () => {
      window.removeEventListener('resize', medirPosicao)
      window.removeEventListener('scroll', medirPosicao, true)
    }
  }, [aberto, options.length])

  useEffect(() => {
    if (!aberto) return

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (containerRef.current?.contains(target)) return
      atualizarAberto(false)
    }

    document.addEventListener('pointerdown', handlePointerDownOutside)
    return () => document.removeEventListener('pointerdown', handlePointerDownOutside)
  }, [aberto])

  const selecionar = (opcao: string) => {
    ativarEscudoPointer()
    onChange(opcao)
    atualizarAberto(false)
    window.setTimeout(() => {
      triggerRef.current?.focus({ preventScroll: true })
    }, 0)
  }

  const triggerClass = disabled
    ? 'w-full rounded-lg border border-slate-200 bg-slate-100 py-2.5 pl-3 pr-10 text-left text-sm text-slate-500 outline-none'
    : (triggerClassName ??
      'w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-3 pr-10 text-left text-sm outline-none transition-shadow focus:border-neutral-300 focus:ring-2 focus:ring-neutral-100')

  return (
    <div ref={containerRef} className={className ?? 'relative min-w-0'}>
      {escudoAtivo ? (
        <div
          aria-hidden
          className="fixed inset-0 z-[100000] cursor-default bg-transparent"
          onPointerDown={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
          onPointerUp={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
        />
      ) : null}

      <span
        id={`${id}-label`}
        className={
          hideLabel
            ? 'sr-only'
            : 'text-sm font-medium text-slate-900'
        }
      >
        {label}
        {obrigatorio && !hideLabel ? <span className="text-red-500"> *</span> : null}
      </span>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-labelledby={`${id}-label`}
        onClick={() => {
          if (disabled) return
          atualizarAberto(!aberto)
        }}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={listboxId}
        aria-invalid={comErro}
        aria-describedby={comErro ? erroId : undefined}
        className={`relative flex items-center ${hideLabel ? 'mt-0' : 'mt-1.5'} ${triggerClass} ${
          disabled
            ? 'cursor-not-allowed'
            : `cursor-pointer ${comErro ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : ''}`
        }`}
        style={{
          color: disabled ? undefined : colors.black,
        }}
      >
        <span className="truncate">{rotuloSelecionado || placeholder}</span>
        {triggerIcon === 'chevron' ? (
          <ChevronDown
            className={`pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-transform ${
              aberto ? 'rotate-180' : ''
            }`}
            aria-hidden
          />
        ) : (
          <Pencil
            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
        )}
      </button>

      {aberto && !disabled ? (
        <div
          ref={popoverRef}
          id={listboxId}
          role="listbox"
          aria-label={popoverTitle}
          className={[
            'absolute left-0 z-[100001] w-[min(320px,calc(100vw-2rem))] min-w-[280px] rounded-xl border border-neutral-200 bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]',
            abreParaCima ? 'bottom-[calc(100%+0.5rem)] top-auto' : 'top-[calc(100%+0.5rem)]',
          ].join(' ')}
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold leading-tight" style={{ color: colors.black }}>
              {popoverTitle}
            </h3>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => atualizarAberto(false)}
              className="shrink-0 cursor-pointer text-sm transition-opacity hover:opacity-80"
              style={{ color: colors.grayMuted }}
            >
              Fechar
            </button>
          </div>
          {popoverHint ? (
            <p className="mb-4 text-xs leading-snug" style={{ color: colors.grayText }}>
              {popoverHint}
            </p>
          ) : null}
          {options.length === 0 ? (
            <p className="text-sm" style={{ color: colors.grayText }}>
              {emptyMessage}
            </p>
          ) : (
            <div className="max-h-60 overflow-y-auto overscroll-y-contain pr-1">
              <div className="flex flex-col gap-3 py-1" role="presentation">
                {options.map((opcao) => {
                  const selected = value === opcao.value
                  return (
                    <button
                      key={opcao.value || '__null__'}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-md border-0 bg-transparent p-0 text-left text-sm leading-snug outline-none hover:bg-black/[0.03]"
                      style={{ color: selected ? colors.blue : colors.black }}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        selecionar(opcao.value)
                      }}
                    >
                      <span
                        aria-hidden
                        className={[
                          'flex size-4 shrink-0 items-center justify-center rounded-full border',
                          selected ? 'border-[#306ED0]' : 'border-gray-300',
                        ].join(' ')}
                      >
                        {selected ? <span className="size-2 rounded-full bg-[#306ED0]" /> : null}
                      </span>
                      <span className="min-w-0">{opcao.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : null}

      {erro ? (
        <p id={erroId} className="mt-1 text-xs text-red-600" role="alert">
          {erro}
        </p>
      ) : null}
    </div>
  )
}
