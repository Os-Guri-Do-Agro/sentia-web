'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Info, Pencil, ArrowRight } from 'lucide-react'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import { maskCnpjBR } from '@/utils/cnpjMask'
import { maskCpfBR } from '@/utils/cpfMask'
import { mensagemErroCpfCampo } from '@/utils/cpfValidar'
import { maskCepBR } from '@/utils/cepMask'
import { nextClient } from '@/app/service/nextClient'
import { useRelatorioQuestionarioStore } from '@/stores/relatorioQuestionarioStore'
import { extrairMensagemErro } from '@/app/service/error'
import AppLoading from '@/app/components/ui/appLoading'
import UfSelect from '@/app/components/ui/ufSelect'
import CnaeSelect from '@/app/components/ui/cnaeSelect'
import type { Questionario, QuestionarioListagem } from '@/types/models/questionario'
import type { CnaeSetorSentia } from '@/types/models/cnae-setor-sentia'
import { rotuloCnaeSetorSentia } from '@/utils/cnaeRotulo'
import { ufBrasilValida } from '@/utils/brasilUfs'
import { extrairData } from '@/utils/extrairData'
import {
  dadosCadastroDoQuestionario,
  questionarioEhEscopoCentroCusto,
  rotuloEscopoOperacional,
} from '@/utils/escopoOperacional'

type CompletarDadosCampos = {
  cnpj: string
  razaoSocial: string
  nomeFantasia: string
  cep: string
  uf: string
  cnaeSetorSentiaId: string
  cnaeLabel: string
  grauRisco: string
  totalColab: string
  colabConvidados: string
  repNome: string
  repCargo: string
  repCpf: string
  respNome: string
  respEmail: string
  abertura: string
  encerramento: string
}

const CAMPOS_VAZIOS: CompletarDadosCampos = {
  cnpj: '',
  razaoSocial: '',
  nomeFantasia: '',
  cep: '',
  uf: '',
  cnaeSetorSentiaId: '',
  cnaeLabel: '',
  grauRisco: '',
  totalColab: '',
  colabConvidados: '',
  repNome: '',
  repCargo: '',
  repCpf: '',
  respNome: '',
  respEmail: '',
  abertura: '',
  encerramento: '',
}

function formatDateInput(value: string | Date | null | undefined): string {
  if (value == null || value === '') return ''
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10)
  }
  return ''
}

function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

const MSG_OBRIGATORIO = 'Campo obrigatório.'

function emailValidoBasico(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function errosCamposObrigatorios(campos: CompletarDadosCampos): Partial<Record<keyof CompletarDadosCampos, string>> {
  const e: Partial<Record<keyof CompletarDadosCampos, string>> = {}

  const dCnpj = apenasDigitos(campos.cnpj)
  if (dCnpj.length === 0) e.cnpj = MSG_OBRIGATORIO
  else if (dCnpj.length !== 14) e.cnpj = 'Informe o CNPJ completo (14 dígitos).'

  if (!campos.razaoSocial.trim()) e.razaoSocial = MSG_OBRIGATORIO
  if (!campos.nomeFantasia.trim()) e.nomeFantasia = MSG_OBRIGATORIO

  const dCep = apenasDigitos(campos.cep)
  if (dCep.length === 0) e.cep = MSG_OBRIGATORIO
  else if (dCep.length !== 8) e.cep = 'Informe o CEP completo (8 dígitos).'

  if (!campos.uf.trim() || !ufBrasilValida(campos.uf)) {
    e.uf = 'Selecione a UF.'
  }

  if (!campos.cnaeSetorSentiaId.trim()) e.cnaeSetorSentiaId = MSG_OBRIGATORIO
  if (!campos.grauRisco.trim()) e.grauRisco = MSG_OBRIGATORIO

  const t = campos.totalColab.trim()
  if (t === '') e.totalColab = MSG_OBRIGATORIO
  else {
    const n = Number.parseInt(t, 10)
    if (!Number.isFinite(n) || n < 0) e.totalColab = 'Informe um número válido.'
  }

  const c = campos.colabConvidados.trim()
  if (c === '') e.colabConvidados = MSG_OBRIGATORIO
  else {
    const n = Number.parseInt(c, 10)
    if (!Number.isFinite(n) || n < 0) e.colabConvidados = 'Informe um número válido.'
  }

  if (!campos.repNome.trim()) e.repNome = MSG_OBRIGATORIO
  if (!campos.repCargo.trim()) e.repCargo = MSG_OBRIGATORIO

  const dCpf = apenasDigitos(campos.repCpf)
  if (dCpf.length === 0) e.repCpf = MSG_OBRIGATORIO
  else {
    const m = mensagemErroCpfCampo(campos.repCpf)
    if (m) e.repCpf = m
  }

  if (!campos.respNome.trim()) e.respNome = MSG_OBRIGATORIO
  const em = campos.respEmail.trim()
  if (!em) e.respEmail = MSG_OBRIGATORIO
  else if (!emailValidoBasico(em)) e.respEmail = 'E-mail inválido.'

  if (!campos.abertura.trim()) e.abertura = MSG_OBRIGATORIO
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(campos.abertura)) e.abertura = 'Data inválida.'

  if (!campos.encerramento.trim()) e.encerramento = MSG_OBRIGATORIO
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(campos.encerramento)) e.encerramento = 'Data inválida.'

  return e
}

function dataInputParaIsoFusoBr(data: string): string | null {
  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return null
  return `${data}T00:00:00`
}

type CompletarDadosPayload = {
  questionario: {
    id: string
    empresaId?: string | null
    centroCustoId?: string | null
    dataInicio?: string | null
    dataFim?: string | null
    maximoEnvios?: number | null
    colaboradoresConvidados?: number | null
    nomeResponsavelInterno?: string | null
    emailResponsavelInterno?: string | null
    empresa?: {
      id: string
      cnpj: string
      razaoSocial: string
      nomeFantasia: string | null
      matriz: boolean
      ativo: boolean
      totalColaboradores: number | null
      cep: string
      uf: string
      cnaeSetorSentiaId: string | null
      grauRisco: string | null
      representanteLegal: {
        nome: string
        cpf: string
        cargo: string
      }
    }
    centroCusto?: {
      id: string
      nome: string
      cnpj: string | null
      ativo: boolean
      razaoSocial?: string | null
      nomeFantasia?: string | null
      totalColaboradores?: number | null
      cep?: string | null
      uf?: string | null
      cnaeSetorSentiaId?: string | null
      grauRisco?: string | null
      representanteLegal?: {
        nome: string
        cpf: string
        cargo: string
      }
    }
  }
}

function montarPayloadCompletarDados(
  q: Questionario,
  campos: CompletarDadosCampos,
): CompletarDadosPayload {
  const escopoCc = questionarioEhEscopoCentroCusto(q)
  const emp = q.empresa
  const cc = q.centroCusto

  if (!escopoCc && !emp?.id) {
    throw new Error('Questionário sem empresa vinculada.')
  }
  if (escopoCc && !cc?.id) {
    throw new Error('Questionário sem centro de custo vinculado.')
  }

  const totalStr = campos.totalColab.trim()
  const totalParsed = totalStr === '' ? NaN : Number.parseInt(totalStr, 10)
  const totalColaboradores = Number.isFinite(totalParsed) ? totalParsed : null

  const colaboradoresConvidadosStr = campos.colabConvidados.trim()
  const colaboradoresConvidadosParsed =
    colaboradoresConvidadosStr === '' ? NaN : Number.parseInt(colaboradoresConvidadosStr, 10)
  const colaboradoresConvidados = Number.isFinite(colaboradoresConvidadosParsed)
    ? colaboradoresConvidadosParsed
    : null

  const repNome = campos.repNome.trim()
  const repCpf = apenasDigitos(campos.repCpf)
  const repCargo = campos.repCargo.trim()
  const cnpjDigits = apenasDigitos(campos.cnpj)
  const cepDigits = apenasDigitos(campos.cep)
  const uf = campos.uf.trim().toUpperCase().slice(0, 2)
  const razaoSocial = campos.razaoSocial.trim()
  const nomeFantasia = campos.nomeFantasia.trim() || null
  const cnaeSetorSentiaId = campos.cnaeSetorSentiaId.trim() || null
  const grauRisco = campos.grauRisco.trim() || null
  const representanteLegal = { nome: repNome, cpf: repCpf, cargo: repCargo }

  const dataInicio = dataInputParaIsoFusoBr(campos.abertura)
  const dataFim = dataInputParaIsoFusoBr(campos.encerramento)

  const questionario: CompletarDadosPayload['questionario'] = {
    id: q.id,
    nomeResponsavelInterno: campos.respNome.trim() || null,
    emailResponsavelInterno: campos.respEmail.trim() || null,
    colaboradoresConvidados,
  }

  if (q.centroCustoId) questionario.centroCustoId = q.centroCustoId
  else if (q.empresaId) questionario.empresaId = q.empresaId
  if (dataInicio) questionario.dataInicio = dataInicio
  if (dataFim) questionario.dataFim = dataFim

  // Q de centro: compliance só em centroCusto (enviar empresa gera erro na API).
  if (escopoCc && cc?.id) {
    questionario.centroCusto = {
      id: cc.id,
      nome: razaoSocial || cc.nome,
      cnpj: cnpjDigits || null,
      ativo: cc.ativo,
      razaoSocial,
      nomeFantasia,
      totalColaboradores,
      cep: cepDigits,
      uf,
      cnaeSetorSentiaId,
      grauRisco,
      representanteLegal,
    }
    return { questionario }
  }

  if (!emp?.id) {
    throw new Error('Questionário sem empresa vinculada.')
  }

  questionario.empresa = {
    id: emp.id,
    cnpj: cnpjDigits,
    razaoSocial,
    nomeFantasia,
    matriz: emp.matriz,
    ativo: emp.ativo,
    totalColaboradores,
    cep: cepDigits,
    uf,
    cnaeSetorSentiaId,
    grauRisco,
    representanteLegal,
  }

  return { questionario }
}

function FieldWithPencil({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  className,
  erro,
  onBlurCampo,
  hint,
  disabled = false,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  className?: string
  erro?: string | null
  onBlurCampo?: (valorAtual: string) => void
  hint?: string
  disabled?: boolean
}) {
  const comErro = Boolean(erro)
  return (
    <div className={className ?? 'min-w-0'}>
      <label
        htmlFor={id}
        className={`mb-1 flex items-center gap-1.5 text-sm font-medium ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
        style={{ color: colors.black }}
      >
        {label}
        {hint && (
          <span className="group relative">
            <Info className="size-3.5 text-neutral-400" aria-hidden />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-800 px-2.5 py-1.5 text-xs font-normal text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              {hint}
            </span>
          </span>
        )}
      </label>
      <div className="relative isolate">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onBlurCampo?.(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={disabled}
          aria-invalid={comErro}
          aria-describedby={comErro ? `${id}-erro` : undefined}
          className={`w-full rounded-lg border py-2.5 pl-3 pr-10 text-sm outline-none transition-shadow placeholder:text-neutral-400 ${
            disabled
              ? 'cursor-not-allowed border-neutral-200 bg-neutral-50 text-neutral-500'
              : `cursor-text bg-white focus:ring-2 ${
                  comErro
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                    : 'border-neutral-200 focus:border-neutral-300 focus:ring-neutral-100'
                }`
          }`}
          style={disabled ? undefined : { color: colors.black }}
        />
        {type !== 'date' && !disabled && (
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

export default function CompletarDadosRelatorioPage() {
  const params = useParams()
  const router = useRouter()
  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )

  const [campos, setCampos] = useState<CompletarDadosCampos>(CAMPOS_VAZIOS)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [questionarioBase, setQuestionarioBase] = useState<Questionario | null>(null)
  const [mostrarErrosValidacao, setMostrarErrosValidacao] = useState(false)

  const errosCalculados = useMemo(() => errosCamposObrigatorios(campos), [campos])
  const errosValidacao = mostrarErrosValidacao ? errosCalculados : {}
  const rotuloEscopo = rotuloEscopoOperacional(questionarioBase)
  const possessivo =
    rotuloEscopo === 'Centro de custo' ? 'do centro de custo' : 'da empresa'

  const atualizarCampos = (patch: Partial<CompletarDadosCampos>) => {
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
        const raw = await nextClient<QuestionarioListagem | { data: QuestionarioListagem }>(
          `/api/questionario/${questionarioId}`,
        )
        if (cancelado) return
        const q = extrairData(raw)
        setQuestionarioBase(q)
        const cadastro = dadosCadastroDoQuestionario(q)
        const rep = cadastro?.representanteLegal
        const total = cadastro?.totalColaboradores
        const convidados = q.colaboradoresConvidados

        const cnaeVinculado = cadastro?.cnaeSetorSentia ?? null
        const cnaeId = cadastro?.cnaeSetorSentiaId?.trim() || cnaeVinculado?.id || ''
        const cnaeLabel = cnaeVinculado ? rotuloCnaeSetorSentia(cnaeVinculado) : ''
        const grauRiscoInicial =
          cadastro?.grauRisco != null && String(cadastro.grauRisco).trim() !== ''
            ? String(cadastro.grauRisco)
            : cnaeVinculado?.grauRiscoNr4 != null
              ? String(cnaeVinculado.grauRiscoNr4)
              : ''

        setCampos({
          ...CAMPOS_VAZIOS,
          cnpj: cadastro?.cnpj ? maskCnpjBR(String(cadastro.cnpj)) : '',
          razaoSocial: cadastro?.razaoSocial != null ? String(cadastro.razaoSocial) : '',
          nomeFantasia: cadastro?.nomeFantasia != null ? String(cadastro.nomeFantasia) : '',
          cep: cadastro?.cep ? maskCepBR(String(cadastro.cep)) : '',
          uf: cadastro?.uf ? String(cadastro.uf).toUpperCase().slice(0, 2) : '',
          cnaeSetorSentiaId: cnaeId,
          cnaeLabel,
          grauRisco: grauRiscoInicial,
          totalColab: total != null && !Number.isNaN(Number(total)) ? String(total) : '',
          colabConvidados:
            convidados != null && !Number.isNaN(Number(convidados)) ? String(convidados) : '',
          repNome: rep?.nome != null ? String(rep.nome) : '',
          repCargo: rep?.cargo != null ? String(rep.cargo) : '',
          repCpf: rep?.cpf ? maskCpfBR(String(rep.cpf)) : '',
          respNome: q.nomeResponsavelInterno != null ? String(q.nomeResponsavelInterno) : '',
          respEmail: q.emailResponsavelInterno != null ? String(q.emailResponsavelInterno) : '',
          abertura: formatDateInput(q.dataInicio),
          encerramento: formatDateInput(q.dataFim),
        })
        setMostrarErrosValidacao(false)

        if (cnaeId && !cnaeVinculado) {
          try {
            const cnaeRaw = await nextClient<CnaeSetorSentia | { data: CnaeSetorSentia }>(
              `/api/cnae-setor-sentia/${encodeURIComponent(cnaeId)}`,
            )
            if (cancelado) return
            const cnae = extrairData(cnaeRaw)
            if (!cnae?.id) return
            setCampos((prev) => ({
              ...prev,
              cnaeSetorSentiaId: cnae.id,
              cnaeLabel: rotuloCnaeSetorSentia(cnae),
              grauRisco:
                prev.grauRisco.trim() !== ''
                  ? prev.grauRisco
                  : cnae.grauRiscoNr4 != null
                    ? String(cnae.grauRiscoNr4)
                    : '',
            }))
          } catch {
            // mantém só o id; usuário pode rebuscar no select
          }
        }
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
    if (!questionarioBase) {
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
      const payload = montarPayloadCompletarDados(questionarioBase, campos)
      await nextClient('/api/questionario/completar-dados', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      toast.success('Dados salvos com sucesso')
      await useRelatorioQuestionarioStore.getState().fetchQuestionario(questionarioId)
      router.push(`/relatorio/${questionarioId}`)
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
              Dados {possessivo}
            </h1>

            <div
              className="grid grid-cols-1 gap-3 overflow-visible sm:grid-cols-2 md:grid-cols-3 lg:max-xl:grid-cols-4 xl:gap-x-3 xl:gap-y-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.5fr)_minmax(0,1.05fr)_minmax(0,0.88fr)_minmax(0,0.58fr)_minmax(0,1fr)_minmax(0,1fr)]"
            >
              <FieldWithPencil
                id="cnpj"
                label="CNPJ"
                value={campos.cnpj}
                onChange={(v) => atualizarCampos({ cnpj: maskCnpjBR(v) })}
                erro={errosValidacao.cnpj}
                placeholder="00.000.000/0001-00"
              />
              <FieldWithPencil
                id="razao"
                label="Razão Social"
                value={campos.razaoSocial}
                onChange={(v) => atualizarCampos({ razaoSocial: v })}
                erro={errosValidacao.razaoSocial}
                placeholder="Razão social conforme contrato social"
              />
              <FieldWithPencil
                id="fantasia"
                label="Nome fantasia"
                value={campos.nomeFantasia}
                onChange={(v) => atualizarCampos({ nomeFantasia: v })}
                erro={errosValidacao.nomeFantasia}
                placeholder="Nome fantasia"
              />
              <FieldWithPencil
                id="cep"
                label="CEP"
                value={campos.cep}
                onChange={(v) => atualizarCampos({ cep: maskCepBR(v) })}
                erro={errosValidacao.cep}
                placeholder="00000-000"
              />
              <UfSelect
                id="uf"
                label="UF"
                value={campos.uf}
                onChange={(uf) => atualizarCampos({ uf })}
                erro={errosValidacao.uf}
              />
              <CnaeSelect
                id="cnae"
                label="CNAE principal"
                valueId={campos.cnaeSetorSentiaId}
                valueLabel={campos.cnaeLabel}
                onChange={(cnae) => {
                  if (!cnae) {
                    atualizarCampos({
                      cnaeSetorSentiaId: '',
                      cnaeLabel: '',
                      grauRisco: '',
                    })
                    return
                  }
                  atualizarCampos({
                    cnaeSetorSentiaId: cnae.id,
                    cnaeLabel: rotuloCnaeSetorSentia(cnae),
                    grauRisco: String(cnae.grauRiscoNr4),
                  })
                }}
                erro={errosValidacao.cnaeSetorSentiaId}
              />
              <FieldWithPencil
                id="grau"
                label="Grau de Risco"
                value={campos.grauRisco}
                onChange={(v) => atualizarCampos({ grauRisco: v })}
                erro={errosValidacao.grauRisco}
                placeholder="Preenchido pelo CNAE"
                disabled
              />
            </div>

            {/*
            Linha 2: campo estreito (# colaboradores) + 3 campos do representante legal
          */}
            <div
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-xl:grid-cols-4 xl:max-w-[900px] xl:gap-x-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1.15fr)_minmax(0,1.05fr)]"
            >
              <FieldWithPencil
                id="colab"
                label="# Total de Colaboradores"
                value={campos.totalColab}
                onChange={(v) => atualizarCampos({ totalColab: v })}
                erro={errosValidacao.totalColab}
                placeholder="00000"
              />
              <FieldWithPencil
                id="repNome"
                label="Nome / Representante Legal"
                value={campos.repNome}
                onChange={(v) => atualizarCampos({ repNome: v })}
                erro={errosValidacao.repNome}
                placeholder="Nome completo"
              />
              <FieldWithPencil
                id="repCargo"
                label="Cargo / Representante Legal"
                value={campos.repCargo}
                onChange={(v) => atualizarCampos({ repCargo: v })}
                erro={errosValidacao.repCargo}
                placeholder={
                  rotuloEscopo === 'Centro de custo'
                    ? 'Cargo no centro de custo'
                    : 'Cargo na empresa'
                }
              />
              <FieldWithPencil
                id="repCpf"
                label="CPF / Representante Legal"
                value={campos.repCpf}
                onChange={(v) => atualizarCampos({ repCpf: maskCpfBR(v) })}
                erro={errosValidacao.repCpf}
                placeholder="000.000.000-00"
              />
            </div>

            <div
              className="flex gap-2 rounded-lg mt-2 text-xs leading-relaxed flex-col"
              style={{ color: colors.grayText }}
            >
              <p className="flex items-center gap-2">
                <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
                Informações úteis
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <p>
                  <span className="font-semibold text-neutral-700">CNAE principal:</span> Obrigatório
                  na abertura do CNPJ, é o código que identifica a atividade de maior faturamento ou
                  foco central {possessivo === 'do centro de custo' ? 'do centro de custo' : 'de uma empresa'}.
                  Determina o enquadramento tributário, obrigações fiscais e sindicais.
                </p>
                <p>
                  <span className="font-semibold text-neutral-700"># Colaboradores:</span> Número total
                  de colaboradores regularmente expostos ao ambiente e à organização do trabalho{' '}
                  {possessivo} — independentemente do vínculo — CLT, PJ fixos e terceirizados
                  permanentes.
                </p>
                <p>
                  <span className="font-semibold text-neutral-700">Representante Legal:</span> Figura
                  representativa {possessivo} que assume a responsabilidade pela veracidade das
                  informações e pela implementação das medidas de segurança.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-neutral-200" />
          <section className="space-y-5">
            <h2 className="text-lg font-semibold" style={{ color: colors.black }}>
              Dados do questionário
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:items-start xl:gap-x-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.75fr)]">
              <FieldWithPencil
                id="respNome"
                label="Nome / Responsável interno"
                value={campos.respNome}
                onChange={(v) => atualizarCampos({ respNome: v })}
                erro={errosValidacao.respNome}
                placeholder="Nome completo"
              />
              <FieldWithPencil
                id="respEmail"
                label="Email / Responsável interno"
                value={campos.respEmail}
                onChange={(v) => atualizarCampos({ respEmail: v })}
                erro={errosValidacao.respEmail}
                placeholder="Email corporativo"
                type="email"
              />
              <FieldWithPencil
                id="colabConvidados"
                label="# Colaboradores convidados"
                value={campos.colabConvidados}
                onChange={(v) => atualizarCampos({ colabConvidados: v })}
                erro={errosValidacao.colabConvidados}
                placeholder="00000"
                hint="Quantidade de pessoas esperadas para responder o questionário"
              />
              <FieldWithPencil
                id="abertura"
                label="Abertura coleta"
                value={campos.abertura}
                onChange={(v) => atualizarCampos({ abertura: v })}
                erro={errosValidacao.abertura}
                placeholder="DD/MM/AAAA"
                type="date"
              />
              <FieldWithPencil
                id="encerramento"
                label="Encerramento coleta"
                value={campos.encerramento}
                onChange={(v) => atualizarCampos({ encerramento: v })}
                erro={errosValidacao.encerramento}
                placeholder="DD/MM/AAAA"
                type="date"
              />
            </div>

            <div
              className="flex gap-3 rounded-lgp-4 text-xs max-w-[700px] leading-relaxed flex-col"
              style={{ color: colors.grayText }}
            >
              <p className="flex items-center gap-2">
                <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
                Informações úteis
              </p>
              <p>
                <span className="font-semibold text-neutral-700">Responsável interno:</span> A NR-1 não exige uma formação específica para o
                elaborador do PGR, mas exige que quem assina tenha competência técnica para identificar perigos e avaliar riscos.
                Cargos mais comuns: 1) Engenheiro de Segurança do Trabalho, 2) Técnico de Segurança do Trabalho, 3) Consultoria Externa
                (foco em saúde e segurança do trabalho), 4) Psicólogo/Médico do Trabalho.
              </p>
            </div>
          </section>

          <div className="pt-2 space-y-2">
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-8 py-3.5 bg-[#1DA1F2] text-sm font-bold uppercase tracking-wide text-white transition-colors hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              {salvando ? 'Salvando…' : 'Salvar informações'}
              <ArrowRight className="size-4" aria-hidden />
            </button>
            {mostrarErrosValidacao && Object.keys(errosCalculados).length > 0 ? (
              <p className="text-xs text-neutral-500" style={{ color: colors.grayText }}>
                Corrija os campos destacados em vermelho e salve novamente.
              </p>
            ) : null}
          </div>
        </form>
      ) : null}
    </div>
  )
}
