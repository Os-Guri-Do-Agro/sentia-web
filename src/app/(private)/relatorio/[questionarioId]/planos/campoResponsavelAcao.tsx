'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { colors } from '@/app/colors'
import { initialsFromName } from '@/app/service/decodeJwtPayload'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'

type CampoResponsavelAcaoProps = {
  id: string
  value: string
  /** `vinculoId` só vem preenchido quando o nome foi escolhido na lista. */
  onChange: (nome: string, vinculoId: string | null) => void
  opcoes: AcessoVinculo[]
  /** Texto em azul quando o nome veio da lista; preto quando é digitação livre. */
  vinculoSelecionado?: boolean
  className?: string
  required?: boolean
  placeholder?: string
}

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const CORES_AVATAR = [
  { bg: '#D2ECFC', text: '#1DA1F2' },
  { bg: '#FCEEFA', text: '#E9448D' },
  { bg: '#E8F5E9', text: '#2E7D32' },
  { bg: '#FFF3E0', text: '#EF6C00' },
  { bg: '#F3E5F5', text: '#7B1FA2' },
  { bg: '#E0F2F1', text: '#00796B' },
  { bg: '#FFEBEE', text: '#C62828' },
  { bg: '#E8EAF6', text: '#3949AB' },
] as const

export default function CampoResponsavelAcao({
  id,
  value,
  onChange,
  opcoes,
  vinculoSelecionado = false,
  className,
  required,
  placeholder = 'Nome ou cargo do responsável',
}: CampoResponsavelAcaoProps) {
  const [aberto, setAberto] = useState(false)
  const [indiceAtivo, setIndiceAtivo] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()

  const sugestoes = useMemo(() => {
    const nomeados = opcoes.flatMap((o) => {
      const nome = o.nome?.trim()
      return nome ? [{ id: o.id, nome }] : []
    })
    const termo = normalizarTexto(value)
    if (!termo) return nomeados
    return nomeados.filter((o) => normalizarTexto(o.nome).includes(termo))
  }, [opcoes, value])

  const listaVisivel = aberto && sugestoes.length > 0

  useEffect(() => {
    setIndiceAtivo(-1)
  }, [value, aberto])

  useEffect(() => {
    if (!aberto) return
    const fecharAoClicarFora = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target || containerRef.current?.contains(target)) return
      setAberto(false)
    }
    document.addEventListener('pointerdown', fecharAoClicarFora)
    return () => document.removeEventListener('pointerdown', fecharAoClicarFora)
  }, [aberto])

  function selecionar(indice: number) {
    const opcao = sugestoes[indice]
    if (!opcao) return
    onChange(opcao.nome, opcao.id)
    setAberto(false)
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setAberto(false)
      }}
    >
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        required={required}
        placeholder={placeholder}
        className={className}
        style={{ color: vinculoSelecionado ? colors.blueButton : colors.black }}
        value={value}
        aria-expanded={listaVisivel}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          listaVisivel && indiceAtivo >= 0 ? `${listboxId}-${indiceAtivo}` : undefined
        }
        onChange={(e) => {
          onChange(e.target.value, null)
          setAberto(true)
        }}
        onFocus={() => setAberto(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setAberto(false)
            return
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (sugestoes.length === 0) return
            e.preventDefault()
            if (!aberto) {
              setAberto(true)
              return
            }
            const passo = e.key === 'ArrowDown' ? 1 : -1
            setIndiceAtivo((atual) => {
              const proximo = atual + passo
              if (proximo < 0) return sugestoes.length - 1
              if (proximo >= sugestoes.length) return 0
              return proximo
            })
            return
          }
          if (e.key === 'Enter' && listaVisivel && indiceAtivo >= 0) {
            e.preventDefault()
            selecionar(indiceAtivo)
          }
        }}
      />

      {listaVisivel ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Responsáveis disponíveis"
          className="absolute left-0 top-[calc(100%+0.5rem)] z-[100001] w-full min-w-[240px] rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_8px_30px_rgba(15,23,42,0.16)]"
        >
          <div className="max-h-56 overflow-y-auto overscroll-y-contain">
            {sugestoes.map((opcao, indice) => {
              const cor = CORES_AVATAR[indice % CORES_AVATAR.length]!
              return (
              <button
                key={opcao.id}
                id={`${listboxId}-${indice}`}
                type="button"
                role="option"
                aria-selected={indice === indiceAtivo}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setIndiceAtivo(indice)}
                onClick={() => selecionar(indice)}
                className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:cursor-pointer ${indice === indiceAtivo ? 'bg-slate-50' : 'bg-transparent'
                  }`}
              >
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{ backgroundColor: cor.bg, color: cor.text }}
                >
                  {initialsFromName(opcao.nome)}
                </span>
                <span className="min-w-0 truncate text-sm text-slate-900">{opcao.nome}</span>
              </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
