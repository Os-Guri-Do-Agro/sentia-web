'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Info, Pencil, ArrowRight, ChevronDown } from 'lucide-react'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import { maskCpfBR } from '@/utils/cpfMask'
import { mensagemErroCpfCampo } from '@/utils/cpfValidar'
import { nextClient } from '@/app/service/nextClient'
import { useRelatorioQuestionarioStore } from '@/stores/relatorioQuestionarioStore'
import { extrairMensagemErro } from '@/app/service/error'
import AppLoading from '@/app/components/ui/appLoading'
import UfSelect from '@/app/components/ui/ufSelect'
import type { Questionario } from '@/types/models/questionario'
import { ufBrasilValida } from '@/utils/brasilUfs'
import { extrairData } from '@/utils/extrairData'
import { dadosCadastroDoQuestionario, rotuloEscopoOperacional } from '@/utils/escopoOperacional'

const TIPOS_DOCUMENTO = ['CREA', 'CRM'] as const

type CompletarAssinaturasCampos = {
  profNome: string
  profEspecialidade: string
  profTipoDoc: string
  profUfDoc: string
  profNumeroDoc: string
  profRqe: string
  repNome: string
  repCargo: string
  repCpf: string
}

const CAMPOS_VAZIOS: CompletarAssinaturasCampos = {
  profNome: '',
  profEspecialidade: '',
  profTipoDoc: '',
  profUfDoc: '',
  profNumeroDoc: '',
  profRqe: '',
  repNome: '',
  repCargo: '',
  repCpf: '',
}

function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

const MSG_OBRIGATORIO = 'Campo obrigatório.'

function errosCamposObrigatorios(
  campos: CompletarAssinaturasCampos,
): Partial<Record<keyof CompletarAssinaturasCampos, string>> {
  const e: Partial<Record<keyof CompletarAssinaturasCampos, string>> = {}

  if (!campos.profNome.trim()) e.profNome = MSG_OBRIGATORIO
  if (!campos.profEspecialidade.trim()) e.profEspecialidade = MSG_OBRIGATORIO

  if (!campos.profTipoDoc.trim() || !(TIPOS_DOCUMENTO as readonly string[]).includes(campos.profTipoDoc)) {
    e.profTipoDoc = campos.profTipoDoc.trim() ? 'Selecione CREA ou CRM.' : MSG_OBRIGATORIO
  }

  if (!campos.profUfDoc.trim() || !ufBrasilValida(campos.profUfDoc)) {
    e.profUfDoc = 'Selecione a UF.'
  }

  if (!campos.profNumeroDoc.trim()) e.profNumeroDoc = MSG_OBRIGATORIO

  if (campos.profTipoDoc === 'CRM' && !campos.profRqe.trim()) {
    e.profRqe = MSG_OBRIGATORIO
  }

  if (!campos.repNome.trim()) e.repNome = MSG_OBRIGATORIO
  if (!campos.repCargo.trim()) e.repCargo = MSG_OBRIGATORIO

  const dCpf = apenasDigitos(campos.repCpf)
  if (dCpf.length === 0) e.repCpf = MSG_OBRIGATORIO
  else {
    const m = mensagemErroCpfCampo(campos.repCpf)
    if (m) e.repCpf = m
  }

  return e
}

type CompletarAssinaturasPayload = {
  questionario: {
    id: string
    representanteLegal?: {
      nome?: string
      cpf?: string
      cargo?: string
    }
    profissionalHabilitado?: {
      nome?: string
      especialidade?: string
      tipoDocumento?: string
      ufDocumento?: string
      numeroDocumento?: string
      rqe?: string
    }
  }
}

function montarPayloadCompletarAssinaturas(
  qId: string,
  campos: CompletarAssinaturasCampos,
  rqeDesabilitado: boolean,
): CompletarAssinaturasPayload {
  return {
    questionario: {
      id: qId,
      representanteLegal: {
        nome: campos.repNome.trim(),
        cpf: apenasDigitos(campos.repCpf),
        cargo: campos.repCargo.trim(),
      },
      profissionalHabilitado: {
        nome: campos.profNome.trim(),
        especialidade: campos.profEspecialidade.trim(),
        tipoDocumento: campos.profTipoDoc.trim().toUpperCase() || '',
        ufDocumento: campos.profUfDoc.trim().toUpperCase().slice(0, 2),
        numeroDocumento: campos.profNumeroDoc.trim(),
        rqe: rqeDesabilitado ? '' : campos.profRqe.trim(),
      },
    },
  }
}

function FieldWithPencil({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled,
  className,
  erro,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  disabled?: boolean
  className?: string
  erro?: string | null
}) {
  const comErro = Boolean(erro)
  return (
    <div className={className ?? 'min-w-0'}>
      <label
        htmlFor={id}
        className="mb-1 block cursor-pointer text-sm font-medium"
        style={{ color: colors.black }}
      >
        {label}
      </label>
      <div className="relative isolate">
        <input
          id={id}
          type={type}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={comErro}
          aria-describedby={comErro ? `${id}-erro` : undefined}
          className={`w-full cursor-text rounded-lg border bg-white py-2.5 pl-3 pr-10 text-sm outline-none transition-shadow placeholder:text-neutral-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 ${comErro
              ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
              : 'border-neutral-200 focus:border-neutral-300 focus:ring-neutral-100'
            }`}
          style={{ color: colors.black }}
        />
        {!disabled && type !== 'date' && (
          <Pencil
            className="pointer-events-none absolute right-3 top-1/2 z-10 size-4 -translate-y-1/2 text-neutral-400"
            aria-hidden
          />
        )}
      </div>
      {erro ? (
        <p id={`${id}-erro`} className="mt-1 text-xs text-red-600" role="alert">
          {erro}
        </p>
      ) : null}
    </div>
  )
}

function TipoDocumentoSelect({
  value,
  onChange,
  erro,
}: {
  value: string
  onChange: (tipo: (typeof TIPOS_DOCUMENTO)[number]) => void
  erro?: string | null
}) {
  const [aberto, setAberto] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const comErro = Boolean(erro)

  useEffect(() => {
    if (!aberto) return

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (!containerRef.current?.contains(target)) {
        setAberto(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [aberto])

  const selecionar = (tipo: (typeof TIPOS_DOCUMENTO)[number]) => {
    onChange(tipo)
    setAberto(false)
  }

  return (
    <div ref={containerRef} className="relative min-w-0">
      <label
        htmlFor="prof-tipo-doc"
        className="mb-1 block cursor-pointer text-sm font-medium"
        style={{ color: colors.black }}
      >
        Tipo / Documento
      </label>
      <button
        type="button"
        id="prof-tipo-doc"
        onClick={() => setAberto((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls="prof-tipo-doc-listbox"
        aria-invalid={comErro}
        aria-describedby={comErro ? 'prof-tipo-doc-erro' : undefined}
        className={`flex w-full cursor-pointer items-center justify-between rounded-lg border bg-white py-2.5 pl-3 pr-3 text-left text-sm outline-none transition-shadow focus:ring-2 ${comErro
            ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
            : 'border-neutral-200 focus:border-neutral-300 focus:ring-neutral-100'
          }`}
        style={{ color: value ? colors.black : colors.grayMuted }}
      >
        <span className="truncate">{value || 'Selecione'}</span>
        <ChevronDown
          className={`size-4 shrink-0 text-neutral-400 transition-transform ${aberto ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      {aberto ? (
        <div
          id="prof-tipo-doc-listbox"
          role="listbox"
          aria-label="Tipo de documento"
          className="absolute left-0 top-[calc(100%+0.5rem)] z-50 w-[320px] min-w-[280px] rounded-xl border border-neutral-200 bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold leading-tight" style={{ color: colors.black }}>
              Tipo de documento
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
          <p className="mt-1 mb-4 text-xs leading-snug" style={{ color: colors.grayText }}>
            Defina abaixo o tipo de documento do profissional habilitado.
          </p>
          <div className="flex flex-col gap-3" role="presentation">
            {(['CRM', 'CREA'] as const).map((tipo) => {
              const selected = value === tipo
              const radioId = `prof-tipo-doc-${tipo}`
              return (
                <label
                  key={tipo}
                  htmlFor={radioId}
                  role="option"
                  aria-selected={selected}
                  className="flex cursor-pointer items-center gap-2.5 text-sm leading-snug"
                  style={{ color: selected ? colors.blue : colors.grayText }}
                >
                  <input
                    id={radioId}
                    type="radio"
                    name="prof-tipo-doc-opcao"
                    value={tipo}
                    checked={selected}
                    onChange={() => selecionar(tipo)}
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
                  <span className="font-medium">{tipo}</span>
                </label>
              )
            })}
          </div>
        </div>
      ) : null}

      {erro ? (
        <p id="prof-tipo-doc-erro" className="mt-1 text-xs text-red-600" role="alert">
          {erro}
        </p>
      ) : null}
    </div>
  )
}

export default function CompletarAssinaturasRelatorioPage() {
  const params = useParams()
  const router = useRouter()
  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )

  const [campos, setCampos] = useState<CompletarAssinaturasCampos>(CAMPOS_VAZIOS)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [questionarioBase, setQuestionarioBase] = useState<Questionario | null>(null)
  const [mostrarErrosValidacao, setMostrarErrosValidacao] = useState(false)

  const rqeDisabled = campos.profTipoDoc === 'CREA'

  const errosCalculados = useMemo(() => errosCamposObrigatorios(campos), [campos])
  const errosValidacao = mostrarErrosValidacao ? errosCalculados : {}
  const possessivo =
    rotuloEscopoOperacional(questionarioBase) === 'Centro de custo'
      ? 'do centro de custo'
      : 'da empresa'

  const atualizarCampos = (patch: Partial<CompletarAssinaturasCampos>) => {
    setCampos((prev) => ({ ...prev, ...patch }))
  }

  useEffect(() => {
    if (!questionarioId) {
      setCarregando(false)
      setQuestionarioBase(null)
      setMostrarErrosValidacao(false)
      return
    }

    let cancelado = false
    setCarregando(true)
    setQuestionarioBase(null)
    setMostrarErrosValidacao(false)

    void (async () => {
      try {
        const raw = await nextClient<Questionario | { data: Questionario }>(
          `/api/questionario/${questionarioId}`,
        )
        if (cancelado) return

        const q = extrairData(raw)
        setQuestionarioBase(q)
        const cadastro = dadosCadastroDoQuestionario(q)
        const prof = cadastro?.profissionalHabilitado
        const rep = cadastro?.representanteLegal

        const tipoDoc = prof?.tipoDocumento != null ? String(prof.tipoDocumento).trim().toUpperCase() : ''
        const tipoDocValido = (TIPOS_DOCUMENTO as readonly string[]).includes(tipoDoc) ? tipoDoc : ''

        const ufBruta =
          prof?.ufDocumento != null ? String(prof.ufDocumento).toUpperCase().slice(0, 2) : ''
        const ufValida = ufBrasilValida(ufBruta) ? ufBruta : ''

        setCampos({
          ...CAMPOS_VAZIOS,
          profNome: prof?.nome != null ? String(prof.nome) : '',
          profEspecialidade: prof?.especialidade != null ? String(prof.especialidade) : '',
          profTipoDoc: tipoDocValido,
          profUfDoc: ufValida,
          profNumeroDoc: prof?.numeroDocumento != null ? String(prof.numeroDocumento) : '',
          profRqe: prof?.rqe != null ? String(prof.rqe) : '',
          repNome: rep?.nome != null ? String(rep.nome) : '',
          repCargo: rep?.cargo != null ? String(rep.cargo) : '',
          repCpf: rep?.cpf ? maskCpfBR(String(rep.cpf)) : '',
        })
        setMostrarErrosValidacao(false)
      } catch (e) {
        if (!cancelado) {
          toast.danger(extrairMensagemErro(e, 'Erro ao carregar questionário'))
        }
      } finally {
        if (!cancelado) setCarregando(false)
      }
    })()

    return () => {
      cancelado = true
    }
  }, [questionarioId])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!questionarioBase?.id || !questionarioId) {
      toast.danger('Questionário não carregado.')
      return
    }
    const erros = errosCamposObrigatorios(campos)
    if (Object.keys(erros).length > 0) {
      setMostrarErrosValidacao(true)
      toast.danger('Preencha todos os campos obrigatórios corretamente.')
      return
    }
    setMostrarErrosValidacao(false)
    setSalvando(true)
    try {
      const payload = montarPayloadCompletarAssinaturas(questionarioBase.id, campos, rqeDisabled)
      await nextClient('/api/questionario/completar-assinaturas', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      toast.success('Informações salvas com sucesso')
      await useRelatorioQuestionarioStore.getState().fetchQuestionario(questionarioId)
      router.push(`/relatorio/${encodeURIComponent(questionarioId)}`)
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : extrairMensagemErro(err, 'Erro ao salvar dados')
      toast.danger(msg)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div
      className="min-h-full w-full min-w-0 px-4 py-8 sm:px-6 [color-scheme:light]"
      style={{ backgroundColor: colors.white }}
    >
      {carregando ? (
        <AppLoading
          text="Carregando dados..."
          className="flex w-full items-center justify-center gap-2 py-16"
          iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
        />
      ) : null}

      {!carregando ? (
        <form onSubmit={handleSubmit} className="mx-auto max-w-[min(100%,1360px)] space-y-10 px-[30px]">
          <section className="space-y-5">
            <h1 className="text-lg font-semibold" style={{ color: colors.black }}>
              Dados do profissional habilitado
            </h1>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.35fr)_minmax(0,0.75fr)_minmax(0,0.52fr)_minmax(0,1fr)_minmax(0,0.85fr)] xl:gap-x-3 xl:gap-y-4">
              <FieldWithPencil
                id="prof-nome"
                label="Nome"
                value={campos.profNome}
                onChange={(v) => atualizarCampos({ profNome: v })}
                placeholder="Nome completo"
                erro={errosValidacao.profNome}
              />
              <FieldWithPencil
                id="prof-especialidade"
                label="Especialidade"
                value={campos.profEspecialidade}
                onChange={(v) => atualizarCampos({ profEspecialidade: v })}
                placeholder="Especialidade"
                erro={errosValidacao.profEspecialidade}
              />
              <TipoDocumentoSelect
                value={campos.profTipoDoc}
                onChange={(v) =>
                  atualizarCampos(v === 'CREA' ? { profTipoDoc: v, profRqe: '' } : { profTipoDoc: v })
                }
                erro={errosValidacao.profTipoDoc}
              />
              <UfSelect
                id="prof-uf-doc"
                label="UF / Documento"
                value={campos.profUfDoc}
                onChange={(uf) => atualizarCampos({ profUfDoc: uf })}
                erro={errosValidacao.profUfDoc}
              />
              <FieldWithPencil
                id="prof-numero-doc"
                label="Número / Documento"
                value={campos.profNumeroDoc}
                onChange={(v) => atualizarCampos({ profNumeroDoc: v })}
                placeholder="000000"
                erro={errosValidacao.profNumeroDoc}
              />
              <FieldWithPencil
                id="prof-rqe"
                label="RQE"
                value={campos.profRqe}
                onChange={(v) => atualizarCampos({ profRqe: v })}
                placeholder="00000"
                disabled={rqeDisabled}
                erro={errosValidacao.profRqe}
              />
            </div>

            <div
              className="flex gap-2.5 rounded-lg flex-col  bg-white text-[11px] leading-tight sm:gap-3  sm:text-xs"
              style={{ color: colors.grayText }}
            >
              <p className="font-medium flex gap-2 items-center text-neutral-800">
                <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
                Informações úteis</p>
              <div className="grid gap-2 max-w-[350px]">
                <p>
                  <span className='font-bold'>Profissional habilitado:</span> O laudo técnico de riscos ocupacionais precisa ser assinado por um médico
                  do trabalho (CRM) ou engenheiro de segurança do trabalho (CREA). Sem essa assinatura, o documento não tem validade legal.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-neutral-200" />

          <section className="space-y-5">
            <h2 className="text-lg font-semibold" style={{ color: colors.black }}>
              Dados do representante legal {possessivo}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:max-w-[1000px] xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.7fr)_minmax(0,1fr)] xl:gap-x-3">
              <FieldWithPencil
                id="rep-nome"
                label="Nome / Representante Legal"
                value={campos.repNome}
                onChange={(v) => atualizarCampos({ repNome: v })}
                placeholder="Nome completo"
                erro={errosValidacao.repNome}
              />
              <FieldWithPencil
                id="rep-cargo"
                label="Cargo / Representante Legal"
                value={campos.repCargo}
                onChange={(v) => atualizarCampos({ repCargo: v })}
                placeholder="Cargo"
                erro={errosValidacao.repCargo}
              />
              <FieldWithPencil
                id="rep-cpf"
                label="CPF / Representante Legal"
                value={campos.repCpf}
                onChange={(v) => atualizarCampos({ repCpf: maskCpfBR(v) })}
                placeholder="000.000.000-00"
                erro={errosValidacao.repCpf}
              />
            </div>

            <div
              className="flex gap-2.5 rounded-lg flex-col bg-white text-[11px] leading-tight sm:gap-3 sm:text-xs"
              style={{ color: colors.grayText }}
            >
              <p className="font-medium flex gap-2 items-center text-neutral-800">
                <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
                Informações úteis</p>
              <div className="grid gap-2 max-w-[450px]">
                <p className="text-balance">
                  <span className="font-bold">Representante Legal:</span> Figura representativa{' '}
                  {possessivo} que assume a responsabilidade pela veracidade das informações e pela
                  implementação das medidas de segurança.
                </p>
              </div>
            </div>
          </section>

          <div className="pt-2">
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
              style={{ backgroundColor: colors.blueButton }}
            >
              Salvar informações
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </form>
      ) : null}
    </div>
  )
}
