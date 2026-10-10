'use client'

import { ETAPAS_RELATO } from '@/app/components/denuncia/denunciaFormat'
import { ChevronDown, Lock } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'

export function IconeCanal({ className = 'size-9' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-[58%] fill-none stroke-current" strokeWidth="1.6">
        <circle cx="12" cy="8" r="3.1" />
        <path d="M5.5 19.2c.8-3.2 3.2-4.8 6.5-4.8s5.7 1.6 6.5 4.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function BotaoPrimario({
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1DA1F2] px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    />
  )
}

export function BotaoSecundario({
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center rounded-lg bg-neutral-100 px-5 py-2.5 text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    />
  )
}

export function BarraLateral({
  etapa,
  bloqueada,
  onIrPara,
}: {
  etapa: number
  bloqueada?: boolean
  onIrPara: (etapa: number) => void
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-neutral-200 bg-white lg:sticky lg:top-0 lg:h-dvh lg:w-[232px] lg:self-start lg:border-r lg:border-b-0">
      <div className="flex items-center gap-2.5 px-4 pt-6 pb-3">
        <img className="h-10 w-10 shrink-0" src="/betaProfileMan2.png" alt="" aria-hidden />
        <p className="text-sm leading-tight font-medium text-[#555555]">
          Canal de
          <br />
          denúncias
        </p>
      </div>

      <nav className="flex gap-1 overflow-x-auto pb-3 max-lg:px-[12px] lg:flex-1 lg:flex-col lg:overflow-visible" aria-label="Etapas do relato">
        {ETAPAS_RELATO.map((nome, indice) => {
          const numero = indice + 1
          const atual = numero === etapa
          const podeVoltar = !bloqueada && numero < etapa
          return (
            <button
              key={nome}
              type="button"
              disabled={!podeVoltar}
              aria-current={atual ? 'step' : undefined}
              onClick={() => {
                if (podeVoltar) onIrPara(numero)
              }}
              className={`flex min-w-max items-center gap-3 rounded-lg px-4 py-[11px] text-left text-sm font-bold text-black lg:w-full lg:min-w-0 ${atual ? 'bg-[#F5F5F5] lg:rounded-none' : ''
                } ${podeVoltar ? 'cursor-pointer hover:bg-[#F5F5F5]' : 'cursor-default'}`}
            >
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full tabular-nums ${atual ? 'bg-white text-black' : 'bg-[#F5F5F5]'
                  }`}
              >
                {numero}
              </span>
              <span>{nome}</span>
            </button>
          )
        })}
      </nav>

      <div className="mx-3 mt-auto mb-5 hidden rounded-xl px-3.5 py-3.5 lg:block">
        <div className="flex items-center gap-2">
          <Lock className="size-4 shrink-0 text-[#444444]" strokeWidth={1.75} aria-hidden />
          <p className="text-sm font-bold text-[#444444]">Canal seguro</p>
        </div>
        <p className="mt-1.5 text-xs leading-snug text-[#626262]">
          Seus dados são criptografados e acessados apenas pela equipe de conformidade.
        </p>
      </div>
    </aside>
  )
}

export function SelectCanal({
  id,
  label,
  value,
  onChange,
  options,
  erro,
  obrigatorio = false,
  borda = 'border-neutral-300',
  abrirParaCima = false,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  erro?: string
  obrigatorio?: boolean
  borda?: string
  abrirParaCima?: boolean
}) {
  const [aberto, setAberto] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listaId = useId()
  const rotulo = options.find((item) => item.value === value)?.label ?? ''

  useEffect(() => {
    if (!aberto) return
    const fechar = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setAberto(false)
    }
    const tecla = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAberto(false)
    }
    document.addEventListener('pointerdown', fechar)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fechar)
      document.removeEventListener('keydown', tecla)
    }
  }, [aberto])

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-neutral-900">
        {label}
        {obrigatorio ? ' *' : ''}
      </label>
      <div className="relative">
        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={aberto}
          aria-controls={listaId}
          onClick={() => setAberto((atual) => !atual)}
          className={`flex w-full cursor-pointer items-center justify-between rounded-lg border bg-white px-3 py-2.5 text-left text-sm text-black ${erro ? 'border-red-400' : borda
            }`}
        >
          <span className={rotulo ? 'text-black' : 'text-neutral-400'}>{rotulo || 'Selecione'}</span>
          <ChevronDown className={`size-4 text-neutral-500 ${aberto ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        {aberto ? (
          <div
            id={listaId}
            role="listbox"
            className={`absolute left-0 z-30 w-max max-w-full rounded-xl border border-neutral-200 bg-white p-3 shadow-[0_10px_30px_rgba(0,0,0,0.12)] ${abrirParaCima ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'
              }`}
          >
            <p className="px-1 pb-2 text-sm font-semibold text-black">Selecione</p>
            <div className="flex flex-col">
              {options.map((opcao) => {
                const selecionado = opcao.value === value
                return (
                  <button
                    key={opcao.value}
                    type="button"
                    role="option"
                    aria-selected={selecionado}
                    className={`flex w-max cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-left text-sm whitespace-nowrap hover:bg-neutral-50 ${selecionado ? 'text-[#3B82F6]' : 'text-black'}`}
                    onClick={() => {
                      onChange(opcao.value)
                      setAberto(false)
                    }}
                  >
                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${selecionado ? 'border-[#3B82F6]' : 'border-neutral-300'
                        }`}
                      aria-hidden
                    >
                      {selecionado ? <span className="size-2 rounded-full bg-[#3B82F6]" /> : null}
                    </span>
                    {opcao.label}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
      {erro ? <p className="mt-1 text-xs text-red-600">{erro}</p> : null}
    </div>
  )
}

export function MensagemErro({ children }: { children: ReactNode }) {
  if (!children) return null
  return <p className="mt-1 text-xs text-red-600">{children}</p>
}

export function RodapeSeguro() {
  return (
    <div className="flex items-start gap-2 px-1 pt-8 text-neutral-500 lg:hidden">
      <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <div>
        <p className="text-xs font-semibold text-neutral-800">Canal seguro</p>
        <p className="mt-1 text-[11px] leading-snug">
          Seus dados são criptografados e acessados apenas pela equipe de conformidade.
        </p>
      </div>
    </div>
  )
}
