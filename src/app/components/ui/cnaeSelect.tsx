'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Loader2, X } from 'lucide-react'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { extrairData } from '@/utils/extrairData'
import { rotuloCnaeSetorSentia } from '@/utils/cnaeRotulo'
import type { CnaeSetorSentia } from '@/types/models/cnae-setor-sentia'

const DEBOUNCE_MS = 350
const MIN_BUSCA = 2

export type CnaeSelectProps = {
  id?: string
  label: string
  valueId: string
  valueLabel: string
  onChange: (cnae: CnaeSetorSentia | null) => void
  erro?: string | null
  className?: string
  placeholder?: string
}

function montarQueryBusca(termo: string): URLSearchParams | null {
  const trimmed = termo.trim()
  if (trimmed.length < MIN_BUSCA) return null

  const digitos = trimmed.replace(/\D/g, '')
  const soCodigo = digitos.length >= MIN_BUSCA && !/[a-zA-ZÀ-ÿ]/.test(trimmed)
  const qs = new URLSearchParams()

  if (soCodigo) {
    qs.set('codigo', digitos)
  } else {
    qs.set('descricao', trimmed)
  }
  return qs
}

export default function CnaeSelect({
  id,
  label,
  valueId,
  valueLabel,
  onChange,
  erro,
  className,
  placeholder = 'Buscar por código ou descrição',
}: CnaeSelectProps) {
  const autoId = useId()
  const fieldId = id ?? `cnae-select-${autoId}`
  const listboxId = `${fieldId}-listbox`
  const erroId = `${fieldId}-erro`

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const [montado, setMontado] = useState(false)
  const [aberto, setAberto] = useState(false)
  const [editando, setEditando] = useState(false)
  const [busca, setBusca] = useState('')
  const [opcoes, setOpcoes] = useState<CnaeSetorSentia[]>([])
  const [carregando, setCarregando] = useState(false)
  const [erroBusca, setErroBusca] = useState<string | null>(null)
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; width: number } | null>(
    null,
  )

  const comErro = Boolean(erro)
  const temSelecao = Boolean(valueId && valueLabel)
  const textoInput = editando ? busca : temSelecao ? valueLabel : busca
  const termoBusca = editando ? busca : ''

  useEffect(() => {
    setMontado(true)
  }, [])

  useEffect(() => {
    if (!aberto) {
      setPopoverPos(null)
      return
    }

    const atualizar = () => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      setPopoverPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 280),
      })
    }

    atualizar()
    window.addEventListener('resize', atualizar)
    window.addEventListener('scroll', atualizar, true)
    return () => {
      window.removeEventListener('resize', atualizar)
      window.removeEventListener('scroll', atualizar, true)
    }
  }, [aberto, opcoes.length, carregando, editando])

  useEffect(() => {
    if (!aberto) return

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (containerRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return
      }
      setAberto(false)
      setEditando(false)
      setBusca('')
      setOpcoes([])
      setErroBusca(null)
    }

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
    }
  }, [aberto])

  useEffect(() => {
    if (!aberto || !editando) {
      if (!editando) {
        setOpcoes([])
        setCarregando(false)
        setErroBusca(null)
      }
      return
    }

    const qs = montarQueryBusca(termoBusca)
    if (!qs) {
      setOpcoes([])
      setCarregando(false)
      setErroBusca(null)
      return
    }

    let cancelado = false
    setCarregando(true)
    setErroBusca(null)

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const raw = await nextClient<CnaeSetorSentia[] | { data: CnaeSetorSentia[] }>(
            `/api/cnae-setor-sentia?${qs.toString()}`,
          )
          if (cancelado) return
          setOpcoes(extrairData(raw) ?? [])
        } catch (e) {
          if (cancelado) return
          setOpcoes([])
          setErroBusca(e instanceof Error ? e.message : 'Erro ao buscar CNAE')
        } finally {
          if (!cancelado) setCarregando(false)
        }
      })()
    }, DEBOUNCE_MS)

    return () => {
      cancelado = true
      window.clearTimeout(timer)
    }
  }, [termoBusca, aberto, editando])

  const abrir = () => {
    setAberto(true)
    requestAnimationFrame(() => {
      const input = inputRef.current
      if (!input) return
      input.focus()
      if (temSelecao && !editando) {
        input.select()
      }
    })
  }

  const selecionar = (item: CnaeSetorSentia) => {
    onChange(item)
    setBusca('')
    setOpcoes([])
    setEditando(false)
    setAberto(false)
  }

  const limpar = () => {
    onChange(null)
    setBusca('')
    setOpcoes([])
    setEditando(true)
    setAberto(true)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const dicaBusca =
    aberto && editando && termoBusca.trim().length > 0 && termoBusca.trim().length < MIN_BUSCA
      ? `Digite ao menos ${MIN_BUSCA} caracteres`
      : null

  const popover =
    aberto && popoverPos && montado ? (
      <div
        ref={popoverRef}
        id={listboxId}
        role="listbox"
        aria-label="Resultados de CNAE"
        className="fixed z-[200] max-h-64 overflow-y-auto overscroll-y-contain rounded-lg border border-neutral-200 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
        style={{
          top: popoverPos.top,
          left: popoverPos.left,
          width: Math.min(popoverPos.width, window.innerWidth - 16),
        }}
      >
        {carregando ? (
          <div className="flex items-center gap-2 px-3 py-3 text-sm text-neutral-500">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Buscando…
          </div>
        ) : null}

        {!carregando && erroBusca ? (
          <p className="px-3 py-3 text-sm text-red-600" role="alert">
            {erroBusca}
          </p>
        ) : null}

        {!carregando && !erroBusca && dicaBusca ? (
          <p className="px-3 py-3 text-sm text-neutral-500">{dicaBusca}</p>
        ) : null}

        {!carregando && !erroBusca && !dicaBusca && !editando && temSelecao ? (
          <p className="px-3 py-3 text-sm text-neutral-500">
            CNAE selecionado. Digite para buscar outro.
          </p>
        ) : null}

        {!carregando &&
        !erroBusca &&
        !dicaBusca &&
        editando &&
        termoBusca.trim().length < MIN_BUSCA ? (
          <p className="px-3 py-3 text-sm text-neutral-500">
            Digite o código ou a descrição do CNAE
          </p>
        ) : null}

        {!carregando &&
        !erroBusca &&
        !dicaBusca &&
        editando &&
        termoBusca.trim().length >= MIN_BUSCA &&
        opcoes.length === 0 ? (
          <p className="px-3 py-3 text-sm text-neutral-500">Nenhum CNAE encontrado</p>
        ) : null}

        {!carregando &&
          opcoes.map((item) => {
            const selected = item.id === valueId
            const rotulo = rotuloCnaeSetorSentia(item)
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selecionar(item)}
                className={`flex w-full cursor-pointer flex-col gap-0.5 border-b border-neutral-100 px-3 py-2.5 text-left text-sm last:border-b-0 hover:bg-neutral-50 ${
                  selected ? 'bg-blue-50' : ''
                }`}
                style={{ color: colors.black }}
              >
                <span className="font-medium leading-snug">{item.codigoCnae}</span>
                <span className="line-clamp-2 text-xs leading-snug text-neutral-500">
                  {item.descricaoOficial}
                </span>
                <span className="text-[11px] text-neutral-400">
                  Grau de risco NR-4: {item.grauRiscoNr4}
                </span>
                <span className="sr-only">{rotulo}</span>
              </button>
            )
          })}
      </div>
    ) : null

  return (
    <div ref={containerRef} className={className ?? 'relative min-w-0'}>
      <label
        htmlFor={fieldId}
        className="mb-1 block cursor-pointer text-sm font-medium"
        style={{ color: colors.black }}
      >
        {label}
      </label>
      <div className="relative isolate">
        <input
          ref={inputRef}
          id={fieldId}
          type="text"
          role="combobox"
          aria-expanded={aberto}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-invalid={comErro}
          aria-describedby={comErro ? erroId : undefined}
          value={textoInput}
          placeholder={placeholder}
          onFocus={abrir}
          onClick={abrir}
          onChange={(e) => {
            const v = e.target.value
            setEditando(true)
            setAberto(true)
            setBusca(v)
            if (temSelecao) onChange(null)
          }}
          className={`w-full cursor-text rounded-lg border bg-white py-2.5 pl-3 pr-12 text-sm outline-none transition-shadow placeholder:text-neutral-400 focus:ring-2 ${
            comErro
              ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
              : 'border-neutral-200 focus:border-neutral-300 focus:ring-neutral-100'
          }`}
          style={{ color: colors.black }}
          autoComplete="off"
        />
        <div className="absolute right-2 top-1/2 z-10 flex -translate-y-1/2 items-center gap-0.5">
          {temSelecao && !editando ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                limpar()
              }}
              className="cursor-pointer rounded p-1 text-neutral-400 hover:text-neutral-600"
              aria-label="Limpar CNAE"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
          {carregando ? (
            <Loader2 className="size-4 animate-spin text-neutral-400" aria-hidden />
          ) : (
            <ChevronDown className="pointer-events-none size-4 text-neutral-400" aria-hidden />
          )}
        </div>
      </div>

      {montado && popover ? createPortal(popover, document.body) : null}

      {erro ? (
        <p id={erroId} className="mt-1 text-xs text-red-600" role="alert">
          {erro}
        </p>
      ) : null}
    </div>
  )
}
