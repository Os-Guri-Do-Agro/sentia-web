'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Trash2 } from 'lucide-react'
import { colors } from '@/app/colors'
import {
  alternativasPadraoDoTipo,
  TIPOS_PERGUNTA_PERSONALIZADO,
  type PerguntaPersonalizada,
  type TipoPerguntaPersonalizadoId,
} from '@/stores/questionarioPersonalizadoStore'

export type CriarQuestaoPayload = {
  id?: string
  questao: string
  descricao: string
  tipo: TipoPerguntaPersonalizadoId
  obrigatoria: boolean
  alternativas: string[]
}

type CriarQuestaoFormProps = {
  variant?: 'page' | 'modal'
  tituloModelo: string
  onTituloModeloChange: (titulo: string) => void
  perguntaInicial?: PerguntaPersonalizada | null
  /** Quando muda, o formulário reinicia (útil no modo page e ao abrir modal). */
  formKey?: string | number
  onClose: () => void
  onSalvar: (payload: CriarQuestaoPayload) => void
}

type OpcaoLinha = {
  id: string
  texto: string
}

type TipoPopoverPos = { top: number; left: number; width: number }

const TIPO_POPOVER_GAP = 8
const TIPO_POPOVER_MARGIN = 8

function precisaAlternativas(tipo: TipoPerguntaPersonalizadoId | ''): boolean {
  return tipo === 'radio' || tipo === 'checkbox'
}

function novaOpcaoId(): string {
  return `op-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function opcoesFromAlternativas(alternativas: string[]): OpcaoLinha[] {
  const preenchidas = alternativas.map((texto) => ({
    id: novaOpcaoId(),
    texto,
  }))
  return [...preenchidas, { id: novaOpcaoId(), texto: '' }]
}

function calcularPosicaoTipoPopover(trigger: HTMLElement): TipoPopoverPos {
  const rect = trigger.getBoundingClientRect()
  const width = rect.width
  let left = rect.left
  if (left + width > window.innerWidth - TIPO_POPOVER_MARGIN) {
    left = Math.max(TIPO_POPOVER_MARGIN, window.innerWidth - width - TIPO_POPOVER_MARGIN)
  }
  return {
    top: rect.bottom + TIPO_POPOVER_GAP,
    left,
    width,
  }
}

export default function CriarQuestaoForm({
  variant = 'modal',
  tituloModelo,
  onTituloModeloChange,
  perguntaInicial = null,
  formKey = 'default',
  onClose,
  onSalvar,
}: CriarQuestaoFormProps) {
  const listboxId = useId()
  const tipoContainerRef = useRef<HTMLDivElement>(null)
  const tipoTriggerRef = useRef<HTMLButtonElement>(null)
  const tipoPopoverRef = useRef<HTMLDivElement>(null)
  const radioName = useId()

  const [questao, setQuestao] = useState('')
  const [descricao, setDescricao] = useState('')
  const [tipo, setTipo] = useState<TipoPerguntaPersonalizadoId | ''>('')
  const [obrigatoria, setObrigatoria] = useState(true)
  const [opcoes, setOpcoes] = useState<OpcaoLinha[]>([{ id: novaOpcaoId(), texto: '' }])
  const [tipoAberto, setTipoAberto] = useState(false)
  const [tipoMontado, setTipoMontado] = useState(false)
  const [tipoPopoverPos, setTipoPopoverPos] = useState<TipoPopoverPos | null>(null)
  /** Rascunho do campo Posição enquanto o usuário digita (aplica no blur/Enter). */
  const [posicaoDraft, setPosicaoDraft] = useState<Record<string, string>>({})

  useEffect(() => {
    setTipoMontado(true)
  }, [])

  useEffect(() => {
    setQuestao(perguntaInicial?.questao ?? '')
    setDescricao(perguntaInicial?.descricao ?? '')
    setTipo(perguntaInicial?.tipo ?? '')
    setObrigatoria(perguntaInicial?.obrigatoria ?? true)
    setOpcoes(
      perguntaInicial?.alternativas?.length
        ? opcoesFromAlternativas(perguntaInicial.alternativas)
        : [{ id: novaOpcaoId(), texto: '' }],
    )
    setPosicaoDraft({})
    setTipoAberto(false)
  }, [formKey, perguntaInicial])

  useLayoutEffect(() => {
    if (!tipoAberto || !tipoTriggerRef.current) {
      setTipoPopoverPos(null)
      return
    }

    const atualizarPosicao = () => {
      if (tipoTriggerRef.current) {
        setTipoPopoverPos(calcularPosicaoTipoPopover(tipoTriggerRef.current))
      }
    }

    atualizarPosicao()
    window.addEventListener('resize', atualizarPosicao)
    window.addEventListener('scroll', atualizarPosicao, true)

    return () => {
      window.removeEventListener('resize', atualizarPosicao)
      window.removeEventListener('scroll', atualizarPosicao, true)
    }
  }, [tipoAberto])

  useEffect(() => {
    if (!tipoAberto) return
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (tipoContainerRef.current?.contains(target)) return
      if (tipoPopoverRef.current?.contains(target)) return
      setTipoAberto(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [tipoAberto])

  const tipoSelecionado = TIPOS_PERGUNTA_PERSONALIZADO.find((t) => t.id === tipo)
  const tipoLabel = tipoSelecionado?.labelCurto
  const alternativasValidas = opcoes.map((o) => o.texto.trim()).filter(Boolean)

  const podeSalvar =
    Boolean(tituloModelo.trim()) &&
    Boolean(questao.trim()) &&
    Boolean(tipo) &&
    (!precisaAlternativas(tipo) || alternativasValidas.length > 0)

  const inputBase =
    'h-11 w-full rounded-[10px] border px-4 text-sm outline-none placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10'

  function atualizarTextoOpcao(id: string, texto: string) {
    setOpcoes((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, texto } : o))
      const ultima = next[next.length - 1]
      if (ultima && ultima.texto.trim() !== '') {
        return [...next, { id: novaOpcaoId(), texto: '' }]
      }
      return next
    })
  }

  function removerOpcao(id: string) {
    setOpcoes((prev) => {
      const next = prev.filter((o) => o.id !== id)
      if (next.length === 0) return [{ id: novaOpcaoId(), texto: '' }]
      const temVazia = next.some((o) => o.texto.trim() === '')
      return temVazia ? next : [...next, { id: novaOpcaoId(), texto: '' }]
    })
  }

  function moverPosicao(id: string, novaPosicao: number) {
    setOpcoes((prev) => {
      const preenchidas = prev.filter((o) => o.texto.trim() !== '')
      const vazias = prev.filter((o) => o.texto.trim() === '')
      const from = preenchidas.findIndex((o) => o.id === id)
      if (from < 0) return prev

      const to = Math.max(0, Math.min(preenchidas.length - 1, novaPosicao - 1))
      if (from === to) return prev

      const reordered = [...preenchidas]
      const [item] = reordered.splice(from, 1)
      if (!item) return prev
      reordered.splice(to, 0, item)
      return [...reordered, ...(vazias.length ? vazias : [{ id: novaOpcaoId(), texto: '' }])]
    })
  }

  function aplicarPosicao(id: string, valorDigitado: string, posicaoAtual: number) {
    const n = Number(valorDigitado.trim())
    setPosicaoDraft((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    if (!Number.isFinite(n) || n < 1) return
    if (n === posicaoAtual) return
    moverPosicao(id, n)
  }

  function handleSelecionarTipo(id: TipoPerguntaPersonalizadoId) {
    setTipo(id)
    setTipoAberto(false)
    if (precisaAlternativas(id) && opcoes.every((o) => !o.texto.trim())) {
      setOpcoes([{ id: novaOpcaoId(), texto: '' }])
    }
  }

  function handleSalvar() {
    if (!podeSalvar || !tipo) return
    const padrao = alternativasPadraoDoTipo(tipo)
    onSalvar({
      id: perguntaInicial?.id,
      questao,
      descricao,
      tipo,
      obrigatoria,
      alternativas: precisaAlternativas(tipo)
        ? alternativasValidas
        : (padrao ?? []),
    })
  }

  const formBody = (
    <>
      <h2
        className={`font-bold leading-none ${variant === 'page' ? 'mb-6 text-[28px]' : 'mb-4 text-[24px]'}`}
        style={{ color: colors.black }}
      >
        {perguntaInicial ? 'Editar questão' : 'Criar questão'}
      </h2>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold" style={{ color: colors.black }}>
            Título do modelo*
          </label>
          <input
            type="text"
            value={tituloModelo}
            onChange={(e) => onTituloModeloChange(e.target.value)}
            placeholder="Título do modelo"
            className={`${inputBase} bg-white`}
            style={{ borderColor: '#d7dbe1', color: colors.black }}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold" style={{ color: colors.black }}>
            Questão*
          </label>
          <input
            type="text"
            value={questao}
            onChange={(e) => setQuestao(e.target.value)}
            placeholder="Título"
            className={`${inputBase} bg-white`}
            style={{ borderColor: '#d7dbe1', color: colors.black }}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold" style={{ color: colors.black }}>
            Descrição (opcional)
          </label>
          <input
            type="text"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição (opcional)"
            className={`${inputBase} bg-white`}
            style={{ borderColor: '#d7dbe1', color: colors.black }}
          />
        </div>

        <div ref={tipoContainerRef} className="space-y-1.5">
          <label className="block text-[14px] font-semibold" style={{ color: colors.black }}>
            Tipo de resposta*
          </label>
          <button
            ref={tipoTriggerRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={tipoAberto}
            aria-controls={listboxId}
            onClick={() => setTipoAberto((v) => !v)}
            className={`${inputBase} flex cursor-pointer items-center justify-between bg-white text-left`}
            style={{
              borderColor: '#d7dbe1',
              color: tipoLabel ? colors.black : colors.grayMuted,
            }}
          >
            <span className="truncate">{tipoLabel || 'Selecione'}</span>
            <ChevronDown
              className={`size-4 shrink-0 text-slate-400 transition-transform ${tipoAberto ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>
        </div>

        {precisaAlternativas(tipo) ? (
          <div>
            <div className="mb-1.5 flex items-end gap-2">
              <label className="min-w-0 flex-1 text-[14px] font-semibold" style={{ color: colors.black }}>
                Opções de resposta*
              </label>
              <span
                className="w-[72px] shrink-0 text-center text-[11px] font-medium"
                style={{ color: colors.black }}
              >
                Posição
              </span>
              <span className="size-11 shrink-0" aria-hidden />
            </div>
            <div className="space-y-2.5">
              {opcoes.map((opcao, index) => {
                const preenchidas = opcoes.filter((o) => o.texto.trim() !== '')
                const ehVazia = opcao.texto.trim() === ''
                const posicaoExibida = ehVazia ? preenchidas.length + 1 : index + 1

                return (
                  <div key={opcao.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opcao.texto}
                      onChange={(e) => atualizarTextoOpcao(opcao.id, e.target.value)}
                      placeholder="Opção de resposta"
                      className={`${inputBase} min-w-0 flex-1 bg-white`}
                      style={{ borderColor: '#d7dbe1', color: colors.black }}
                    />
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, preenchidas.length)}
                      value={posicaoDraft[opcao.id] ?? String(posicaoExibida)}
                      disabled={ehVazia}
                      onChange={(e) => {
                        setPosicaoDraft((prev) => ({
                          ...prev,
                          [opcao.id]: e.target.value,
                        }))
                      }}
                      onBlur={(e) => aplicarPosicao(opcao.id, e.target.value, posicaoExibida)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          ;(e.target as HTMLInputElement).blur()
                        }
                      }}
                      className="h-11 w-[72px] shrink-0 rounded-[10px] border bg-white px-2 text-center text-sm outline-none disabled:opacity-50 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                      style={{ borderColor: '#d7dbe1', color: colors.black }}
                      aria-label={`Posição da opção ${posicaoExibida}`}
                    />
                    <button
                      type="button"
                      aria-label="Remover opção"
                      disabled={ehVazia && preenchidas.length === 0}
                      onClick={() => removerOpcao(opcao.id)}
                      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border bg-white transition-opacity hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-30"
                      style={{ borderColor: '#d7dbe1', color: colors.grayText }}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <p className="text-[14px] font-semibold" style={{ color: colors.black }}>
            Resposta obrigatória?*
          </p>
          <div className="flex items-center gap-6">
            <label
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium"
              style={{ color: colors.black }}
            >
              <input
                type="radio"
                name={radioName}
                checked={obrigatoria}
                onChange={() => setObrigatoria(true)}
                className="size-4 accent-[#306ED0]"
              />
              SIM
            </label>
            <label
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium"
              style={{ color: colors.black }}
            >
              <input
                type="radio"
                name={radioName}
                checked={!obrigatoria}
                onChange={() => setObrigatoria(false)}
                className="size-4 accent-[#306ED0]"
              />
              NÃO
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-lg bg-[#F5F5F5] px-5 text-sm font-medium"
            style={{ color: colors.black }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSalvar}
            disabled={!podeSalvar}
            className="h-10 cursor-pointer rounded-lg px-5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
            style={{ backgroundColor: colors.black }}
          >
            Salvar
          </button>
        </div>
      </div>
    </>
  )

  const tipoListbox =
    tipoAberto && tipoPopoverPos && tipoMontado
      ? createPortal(
          <div
            ref={tipoPopoverRef}
            id={listboxId}
            role="listbox"
            aria-label="Tipo de resposta"
            className="fixed z-[200] rounded-xl border border-neutral-200 bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
            style={{
              top: tipoPopoverPos.top,
              left: tipoPopoverPos.left,
              width: tipoPopoverPos.width,
            }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-2.5">
              {TIPOS_PERGUNTA_PERSONALIZADO.map((opcao) => {
                const selected = tipo === opcao.id
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-md p-1 text-left text-sm outline-none hover:bg-black/[0.03]"
                    style={{ color: colors.black }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelecionarTipo(opcao.id)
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
                    <span>{opcao.label}</span>
                  </button>
                )
              })}
            </div>
          </div>,
          document.body,
        )
      : null

  if (variant === 'page') {
    return (
      <div className="flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-white px-6 py-8">
        <div className="w-full max-w-[520px]">{formBody}</div>
        {tipoListbox}
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[700px] flex-col overflow-hidden rounded-[14px] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{formBody}</div>
      </div>
      {tipoListbox}
    </div>
  )
}
