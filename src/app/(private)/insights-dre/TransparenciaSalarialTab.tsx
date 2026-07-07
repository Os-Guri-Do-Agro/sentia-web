'use client'

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { toast } from '@heroui/react'
import { Loader2 } from 'lucide-react'
import AppCheckbox from '@/app/components/ui/appCheckbox'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { colors } from '@/app/colors'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import type {
  FaixaCargoApi,
  RelatorioSemestralCicloAtual,
  RelatorioSemestralHistoricoItem,
  RelatorioSemestralPainel,
  RelatorioSemestralSalvarBody,
  RelatorioSemestralStatus,
} from '@/types/api/relatorio-semestral'
import { extrairData } from '@/utils/extrairData'
import { DRE_CORES, type InsightsDreAbaId } from './constants'
import MenuInsightsDre from './MenuInsightsDre'

const PORTAL_EMPREGA_BRASIL = 'https://servicos.mte.gov.br/empregador/#/login'

const BORDA_CARD = '#D9D9D9'
const COR_INATIVA = '#D9D9D9'
const HEADER_TABELA = '#F5F5F5'
const BORDA_TABELA = '#E8E8E8'

const CLASSE_HEADER_CELULA = 'px-3 py-2.5 text-left text-[10px] font-bold uppercase tracking-wide text-[#666666]'
const CLASSE_HEADER_GAP = `${CLASSE_HEADER_CELULA} whitespace-nowrap`
const CLASSE_CELULA = 'px-3 py-3 align-middle'
const CLASSE_CELULA_GAP = `${CLASSE_CELULA} whitespace-nowrap text-[#666666]`

const FAIXAS_CARGO = [
  { id: 'diretoria', label: 'Diretoria' },
  { id: 'gestao', label: 'Gestão' },
  { id: 'analista', label: 'Analista' },
  { id: 'operacional', label: 'Operacional' },
] as const

type FaixaCargoId = (typeof FAIXAS_CARGO)[number]['id']

const FAIXA_PARA_API: Record<FaixaCargoId, FaixaCargoApi> = {
  diretoria: 'DIRETORIA',
  gestao: 'GESTAO',
  analista: 'ANALISTA',
  operacional: 'OPERACIONAL',
}

const FAIXA_DA_API: Record<FaixaCargoApi, FaixaCargoId> = {
  DIRETORIA: 'diretoria',
  GESTAO: 'gestao',
  ANALISTA: 'analista',
  OPERACIONAL: 'operacional',
}

type FaixaCargoDados = {
  salarioHomens: number | null
  salarioMulheres: number | null
  numHomens: number | null
  numMulheres: number | null
}

type EtapasRelatorio = {
  questionarioPreenchido: boolean
  pdfBaixado: boolean
  relatorioPublicado: boolean
}

type EstadoEtapa = 'ativa' | 'concluida' | 'inativa'

function obterEstadoEtapa(numero: number, etapas: EtapasRelatorio): EstadoEtapa {
  if (numero === 1) {
    if (etapas.questionarioPreenchido) return 'concluida'
    return 'ativa'
  }
  if (numero === 2) {
    if (etapas.pdfBaixado) return 'concluida'
    if (etapas.questionarioPreenchido) return 'ativa'
    return 'inativa'
  }
  if (numero === 3) {
    if (etapas.relatorioPublicado) return 'concluida'
    if (etapas.pdfBaixado) return 'ativa'
    return 'inativa'
  }
  return 'inativa'
}

function criarFaixasVazias(): Record<FaixaCargoId, FaixaCargoDados> {
  return {
    diretoria: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    gestao: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    analista: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    operacional: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
  }
}

function parseNumero(valor: string): number | null {
  const limpo = valor.replace(/\./g, '').replace(',', '.').trim()
  if (!limpo) return null
  const num = Number(limpo)
  return Number.isFinite(num) ? num : null
}

function parseNumeroMonetario(valor: string): number | null {
  const num = parseNumero(valor)
  if (num == null) return null
  return Math.round(num * 100) / 100
}

function parseNumeroInteiro(valor: string): number | null {
  const limpo = valor.replace(/\D/g, '')
  if (!limpo) return null
  const num = Number(limpo)
  return Number.isFinite(num) ? num : null
}

function sanitizarEntradaMonetaria(valor: string): string {
  if (!valor) return ''

  let v = valor.replace(/[^\d,.]/g, '')

  if (v.includes('.') && v.includes(',')) {
    v = v.replace(/\./g, '')
  } else if (v.includes('.') && !v.includes(',')) {
    const partes = v.split('.')
    v = partes.length === 2 ? `${partes[0]},${partes[1]}` : v.replace(/\./g, '')
  }

  const [inteira = '', decimal = ''] = v.split(',')
  const inteiraLimpa = inteira.replace(/\D/g, '')
  const decimalLimpa = decimal.replace(/\D/g, '').slice(0, 2)

  if (v.includes(',')) {
    return `${inteiraLimpa},${decimalLimpa}`
  }

  return inteiraLimpa
}

function sanitizarEntradaInteira(valor: string): string {
  return valor.replace(/\D/g, '')
}

function arredondarMonetario(valor: number | null | undefined): number | undefined {
  if (valor == null) return undefined
  return Math.round(valor * 100) / 100
}

function calcularGapPercentual(referencia: number | null, comparado: number | null): number | null {
  if (referencia == null || comparado == null || referencia <= 0) return null
  return ((referencia - comparado) / referencia) * 100
}

function arredondarPercentual(valor: number | null | undefined): number | undefined {
  if (valor == null) return undefined
  return Math.round(valor * 100) / 100
}

function formatarGap(valor: number | null): string {
  if (valor == null) return '0.0%'
  return `${valor.toFixed(1)}%`
}

function formatarGapCard(valor: number | null): string {
  if (valor == null) return '%'
  return `${Math.abs(valor).toFixed(1)}%`
}

function obterBadgeStatusHistorico(status: RelatorioSemestralStatus): {
  label: string
  backgroundColor: string
  color: string
} {
  if (status === 'PUBLICADO') {
    return {
      label: 'Concluído',
      backgroundColor: DRE_CORES.blindagemBg,
      color: DRE_CORES.blindagemText,
    }
  }

  return {
    label: 'Pendente',
    backgroundColor: DRE_CORES.multaNr1Bg,
    color: DRE_CORES.multaNr1Text,
  }
}

function calcularGapGenero(faixas: Record<FaixaCargoId, FaixaCargoDados>): number | null {
  let somaSalarioHomens = 0
  let somaSalarioMulheres = 0
  let faixasComSalarios = 0

  for (const faixa of Object.values(faixas)) {
    if (faixa.salarioHomens == null || faixa.salarioMulheres == null) continue
    somaSalarioHomens += faixa.salarioHomens
    somaSalarioMulheres += faixa.salarioMulheres
    faixasComSalarios += 1
  }

  if (faixasComSalarios === 0) return null

  const mediaHomens = somaSalarioHomens / faixasComSalarios
  const mediaMulheres = somaSalarioMulheres / faixasComSalarios
  return calcularGapPercentual(mediaHomens, mediaMulheres)
}

function calcularMulheresLideranca(faixas: Record<FaixaCargoId, FaixaCargoDados>): number | null {
  const gestao = faixas.gestao
  const diretoria = faixas.diretoria
  const mulheres = (gestao.numMulheres ?? 0) + (diretoria.numMulheres ?? 0)
  const homens = (gestao.numHomens ?? 0) + (diretoria.numHomens ?? 0)
  const total = mulheres + homens
  if (total === 0) return null
  return (mulheres / total) * 100
}

function formatarMonetarioInput(valor: number | null | undefined): string {
  if (valor == null) return ''
  const arredondado = Math.round(valor * 100) / 100
  const [inteira, decimal] = arredondado.toFixed(2).split('.')
  const decimalSemZeros = decimal.replace(/0+$/, '')
  return decimalSemZeros ? `${inteira},${decimalSemZeros}` : inteira
}

function formatarInteiroInput(valor: number | null | undefined): string {
  if (valor == null) return ''
  return String(Math.trunc(valor))
}

function criarInputsFaixasVazios(): Record<FaixaCargoId, Record<keyof FaixaCargoDados, string>> {
  return FAIXAS_CARGO.reduce(
    (acc, { id }) => ({
      ...acc,
      [id]: {
        salarioHomens: '',
        salarioMulheres: '',
        numHomens: '',
        numMulheres: '',
      },
    }),
    {} as Record<FaixaCargoId, Record<keyof FaixaCargoDados, string>>,
  )
}

function aplicarFaixasDaApi(
  salarioPorFaixaCargo: RelatorioSemestralPainel['salarioPorFaixaCargo'],
): {
  faixas: Record<FaixaCargoId, FaixaCargoDados>
  inputs: Record<FaixaCargoId, Record<keyof FaixaCargoDados, string>>
} {
  const faixas = criarFaixasVazias()
  const inputs = criarInputsFaixasVazios()

  for (const item of salarioPorFaixaCargo) {
    const faixaId = FAIXA_DA_API[item.faixa]
    if (!faixaId) continue

    faixas[faixaId] = {
      salarioHomens:
        item.salarioMedioHomens != null ? Math.round(item.salarioMedioHomens * 100) / 100 : null,
      salarioMulheres:
        item.salarioMedioMulheres != null ? Math.round(item.salarioMedioMulheres * 100) / 100 : null,
      numHomens: item.quantidadeHomens,
      numMulheres: item.quantidadeMulheres,
    }
    inputs[faixaId] = {
      salarioHomens: formatarMonetarioInput(item.salarioMedioHomens),
      salarioMulheres: formatarMonetarioInput(item.salarioMedioMulheres),
      numHomens: formatarInteiroInput(item.quantidadeHomens),
      numMulheres: formatarInteiroInput(item.quantidadeMulheres),
    }
  }

  return { faixas, inputs }
}

function todosCamposPreenchidos(
  faixas: Record<FaixaCargoId, FaixaCargoDados>,
  salarioBrancos: string,
  salarioNaoBrancos: string,
): boolean {
  for (const { id } of FAIXAS_CARGO) {
    const faixa = faixas[id]
    if (
      faixa.salarioHomens == null ||
      faixa.salarioMulheres == null ||
      faixa.numHomens == null ||
      faixa.numMulheres == null
    ) {
      return false
    }
  }

  return parseNumeroMonetario(salarioBrancos) != null && parseNumeroMonetario(salarioNaoBrancos) != null
}

function montarPayloadSalvar(
  etapas: EtapasRelatorio,
  faixas: Record<FaixaCargoId, FaixaCargoDados>,
  gapGenero: number | null,
  mulheresLideranca: number | null,
  gapRaca: number | null,
  salarioBrancos: string,
  salarioNaoBrancos: string,
): RelatorioSemestralSalvarBody {
  return {
    etapaQuestionarioPreenchido: etapas.questionarioPreenchido,
    etapaPdfBaixado: etapas.pdfBaixado,
    etapaRelatorioPublicado: etapas.relatorioPublicado,
    gapSalarialGeneroPercentual: arredondarPercentual(gapGenero),
    mulheresLiderancaPercentual: arredondarPercentual(mulheresLideranca),
    gapSalarialRacaPercentual: arredondarPercentual(gapRaca),
    salarioMedioBrancos: arredondarMonetario(parseNumeroMonetario(salarioBrancos)),
    salarioMedioNaoBrancos: arredondarMonetario(parseNumeroMonetario(salarioNaoBrancos)),
    faixasCargo: FAIXAS_CARGO.map(({ id }) => ({
      faixa: FAIXA_PARA_API[id],
      salarioMedioHomens: arredondarMonetario(faixas[id].salarioHomens),
      salarioMedioMulheres: arredondarMonetario(faixas[id].salarioMulheres),
      quantidadeHomens: faixas[id].numHomens ?? undefined,
      quantidadeMulheres: faixas[id].numMulheres ?? undefined,
      gapSalarial: arredondarPercentual(
        calcularGapPercentual(faixas[id].salarioHomens, faixas[id].salarioMulheres),
      ),
    })),
  }
}

type TextosEtapasCiclo = {
  rotuloEtapa1: string
  rotuloEtapa2: string
  rotuloEtapa3: string
  detalheEtapa3: string
  alertaEtapa1: string
  alertaEtapa3: string
}

function obterUltimoDiaFevereiro(ano: number): number {
  return new Date(ano, 2, 0).getDate()
}

function obterTextosEtapasCiclo(
  ciclo: Pick<RelatorioSemestralCicloAtual, 'semestre' | 'ano' | 'proximoRelatorioLabel'>,
): TextosEtapasCiclo {
  const proximoCiclo = ciclo.proximoRelatorioLabel ?? 'o próximo ciclo'
  const detalheEtapa3 = `Publique em site, LinkedIn ou intranet em local visível. Deve ficar no ar até o próximo ciclo (${proximoCiclo}).`

  if (ciclo.semestre === 'PRIMEIRO') {
    const ultimoDiaFevereiro = obterUltimoDiaFevereiro(ciclo.ano)

    return {
      rotuloEtapa1: `Etapa 1 · Até ${ultimoDiaFevereiro} fevereiro`,
      rotuloEtapa2: 'Etapa 2 · A partir de março',
      rotuloEtapa3: 'Etapa 3 · Até 31 março',
      detalheEtapa3,
      alertaEtapa1: `ETAPA 1 PENDENTE — PREENCHA O QUESTIONÁRIO NO PORTAL EMPREGA BRASIL ATÉ ${ultimoDiaFevereiro} DE FEVEREIRO.`,
      alertaEtapa3: 'ETAPA 3 PENDENTE — PUBLIQUE O RELATÓRIO NOS CANAIS DA EMPRESA ATÉ 31 DE MARÇO.',
    }
  }

  return {
    rotuloEtapa1: 'Etapa 1 · Até 31 agosto',
    rotuloEtapa2: 'Etapa 2 · A partir de setembro',
    rotuloEtapa3: 'Etapa 3 · Até 30 setembro',
    detalheEtapa3,
    alertaEtapa1: 'ETAPA 1 PENDENTE — PREENCHA O QUESTIONÁRIO NO PORTAL EMPREGA BRASIL ATÉ 31 DE AGOSTO.',
    alertaEtapa3: 'ETAPA 3 PENDENTE — PUBLIQUE O RELATÓRIO NOS CANAIS DA EMPRESA ATÉ 30 DE SETEMBRO.',
  }
}

function mensagemEtapaPendente(etapas: EtapasRelatorio, textos: TextosEtapasCiclo): string {
  if (!etapas.questionarioPreenchido) {
    return textos.alertaEtapa1
  }
  if (!etapas.pdfBaixado) {
    return 'ETAPA 2 PENDENTE — BAIXE O PDF GERADO PELO MTE NO PORTAL EMPREGA BRASIL.'
  }
  if (!etapas.relatorioPublicado) {
    return textos.alertaEtapa3
  }
  return 'TODAS AS ETAPAS CONCLUÍDAS — RELATÓRIO SEMESTRAL EM CONFORMIDADE.'
}

function InputCelula({
  placeholder,
  value,
  onChange,
  ariaLabel,
  disabled,
  tipo = 'texto',
}: {
  placeholder: string
  value: string
  onChange: (valor: string) => void
  ariaLabel: string
  disabled?: boolean
  tipo?: 'monetario' | 'inteiro' | 'texto'
}) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const bruto = event.target.value
    if (tipo === 'monetario') {
      onChange(sanitizarEntradaMonetaria(bruto))
      return
    }
    if (tipo === 'inteiro') {
      onChange(sanitizarEntradaInteira(bruto))
      return
    }
    onChange(bruto)
  }

  return (
    <input
      type="text"
      inputMode={tipo === 'inteiro' ? 'numeric' : 'decimal'}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      aria-label={ariaLabel}
      disabled={disabled}
      readOnly={disabled}
      className="w-full rounded-md border bg-white px-2.5 py-2 text-sm text-black placeholder:text-[#BBBBBB] focus:border-[#BBBBBB] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F5F5] disabled:text-[#666666]"
      style={{ borderColor: BORDA_CARD }}
    />
  )
}

function CardMetrica({
  titulo,
  valor,
  descricao,
  rodape,
}: {
  titulo: string
  valor: string
  descricao: string
  rodape: string
}) {
  const preenchido = valor !== '%'

  return (
    <div
      className="flex flex-1 flex-col rounded-lg border p-4 shadow-sm"
      style={{
        backgroundColor: preenchido ? '#DDF1FD' : colors.white,
        borderColor: preenchido ? '#DDF1FD' : BORDA_CARD,
      }}
    >
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">{titulo}</p>
      <p
        className="mt-2 text-[2.75rem] font-bold leading-none"
        style={{ color: preenchido ? colors.black : '#EDEDED' }}
      >
        {valor}
      </p>
      <p className="mt-2 text-sm text-slate-700">{descricao}</p>
      <span
        className="mt-4 inline-flex w-fit rounded-[4px] px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide"
        style={{
          backgroundColor: preenchido ? colors.blueButton : '#EDEDED',
          color: preenchido ? colors.white : colors.black,
        }}
      >
        {rodape}
      </span>
    </div>
  )
}

function BotaoGhost({
  children,
  href,
  disabled,
  ativo,
  onClick,
}: {
  children: string
  href?: string
  disabled?: boolean
  ativo?: boolean
  onClick?: () => void
}) {
  const cor = disabled || !ativo ? COR_INATIVA : colors.blueButton
  const className =
    'inline-flex items-center justify-center rounded-md border bg-transparent px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-opacity disabled:cursor-not-allowed'

  if (href && !disabled && ativo) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        style={{ borderColor: cor, color: cor }}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled={disabled || !ativo}
      onClick={onClick}
      className={className}
      style={{ borderColor: cor, color: cor }}
    >
      {children}
    </button>
  )
}

function BlocoSkeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`} aria-hidden />
}

function CicloRelatorioSkeleton() {
  return (
    <div
      className="rounded-lg bg-white p-4 shadow-sm"
      aria-busy="true"
      aria-label="Carregando ciclo do relatório"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <BlocoSkeleton className="h-7 w-64" />
        <BlocoSkeleton className="h-5 w-28" />
      </div>
      <BlocoSkeleton className="mb-4 h-4 w-full max-w-md" />
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((indice) => (
          <div
            key={indice}
            className="rounded-lg border p-3"
            style={{ borderColor: BORDA_CARD }}
          >
            <BlocoSkeleton className="h-3 w-24" />
            <BlocoSkeleton className="mt-2 h-5 w-full" />
            <BlocoSkeleton className="mt-2 h-12 w-full" />
            <BlocoSkeleton className="mt-4 h-4 w-36" />
            <BlocoSkeleton className="mt-4 h-9 w-full" />
          </div>
        ))}
      </div>
      <BlocoSkeleton className="mt-5 h-10 w-full" />
    </div>
  )
}

type NumeroEtapa = 1 | 2 | 3

function EtapaCard({
  rotulo,
  titulo,
  detalhe,
  checkboxLabel,
  checked,
  onToggle,
  acao,
  estado,
  checkboxDesabilitado,
  carregando,
}: {
  rotulo: string
  titulo: string
  detalhe: string
  checkboxLabel: string
  checked: boolean
  onToggle: () => void
  acao: ReactNode
  estado: EstadoEtapa
  checkboxDesabilitado?: boolean
  carregando?: boolean
}) {
  const inativa = estado === 'inativa'
  const corTitulo = inativa ? COR_INATIVA : colors.black
  const corDetalhe = inativa ? COR_INATIVA : colors.black
  const checkboxBloqueado = checkboxDesabilitado || carregando

  return (
    <div
      className="relative flex h-full flex-col rounded-lg border bg-white p-3"
      style={{ borderColor: BORDA_CARD }}
      aria-busy={carregando}
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-[#999999]">{rotulo}</p>
      <p className="mt-1 text-base font-bold leading-snug" style={{ color: corTitulo }}>
        {titulo}
      </p>
      <p className="mt-2 flex-1 text-[13px] leading-[1.2] font-medium" style={{ color: corDetalhe }}>
        {detalhe}
      </p>
      <div className="mt-4 flex flex-col gap-4">
        <label
          className={`flex items-center gap-2 ${checkboxBloqueado ? 'cursor-default' : 'cursor-pointer'}`}
        >
          {carregando ? (
            <Loader2
              className="size-4 shrink-0 animate-spin"
              style={{ color: colors.blueButton }}
              aria-hidden
            />
          ) : (
            <AppCheckbox
              checked={checked}
              onChange={onToggle}
              disabled={checkboxBloqueado}
              readOnly={checkboxBloqueado}
              aria-label={checkboxLabel}
              size="sm"
            />
          )}
          <span className="text-sm font-semibold" style={{ color: corDetalhe }}>
            {carregando ? 'Salvando...' : checkboxLabel}
          </span>
        </label>
        <div>{acao}</div>
      </div>
    </div>
  )
}

export default function TransparenciaSalarialTab({
  abaAtiva,
  onAbaChange,
}: {
  abaAtiva: InsightsDreAbaId
  onAbaChange: (id: InsightsDreAbaId) => void
}) {
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [etapaSalvando, setEtapaSalvando] = useState<NumeroEtapa | null>(null)

  const salvando = etapaSalvando !== null

  const [cicloAtual, setCicloAtual] = useState<RelatorioSemestralCicloAtual | null>(null)
  const [relatorioId, setRelatorioId] = useState<string | null>(null)
  const [historico, setHistorico] = useState<RelatorioSemestralHistoricoItem[]>([])

  const [etapas, setEtapas] = useState<EtapasRelatorio>({
    questionarioPreenchido: false,
    pdfBaixado: false,
    relatorioPublicado: false,
  })

  const [faixas, setFaixas] = useState(criarFaixasVazias())
  const [inputsFaixas, setInputsFaixas] = useState(criarInputsFaixasVazios())

  const [salarioBrancos, setSalarioBrancos] = useState('')
  const [salarioNaoBrancos, setSalarioNaoBrancos] = useState('')

  const publicado = cicloAtual?.status === 'PUBLICADO'
  const camposSomenteLeitura = salvando

  const aplicarPainel = useCallback((painel: RelatorioSemestralPainel) => {
    const { faixas: faixasApi, inputs } = aplicarFaixasDaApi(painel.salarioPorFaixaCargo)

    setCicloAtual(painel.cicloAtual)
    setRelatorioId(painel.cicloAtual.id)
    setHistorico(painel.historico)
    setEtapas({
      questionarioPreenchido: painel.cicloAtual.etapaQuestionarioPreenchido,
      pdfBaixado: painel.cicloAtual.etapaPdfBaixado,
      relatorioPublicado: painel.cicloAtual.etapaRelatorioPublicado,
    })
    setFaixas(faixasApi)
    setInputsFaixas(inputs)

    const gapRaca = painel.gapSalarialPorRaca
    setSalarioBrancos(formatarMonetarioInput(gapRaca?.salarioMedioBrancos))
    setSalarioNaoBrancos(formatarMonetarioInput(gapRaca?.salarioMedioNaoBrancos))
  }, [])

  const carregarPainel = useCallback(async (silencioso = false) => {
    if (!silencioso) {
      setLoading(true)
    }
    setErro(null)
    try {
      const raw = await nextClient<RelatorioSemestralPainel | { data: RelatorioSemestralPainel }>(
        '/api/relatorio-semestral/painel',
      )
      aplicarPainel(extrairData(raw))
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar o relatório semestral'))
    } finally {
      if (!silencioso) {
        setLoading(false)
      }
    }
  }, [aplicarPainel])

  useEffect(() => {
    carregarPainel()
  }, [carregarPainel])

  const gapGenero = useMemo(() => calcularGapGenero(faixas), [faixas])
  const mulheresLideranca = useMemo(() => calcularMulheresLideranca(faixas), [faixas])
  const gapRaca = useMemo(
    () =>
      calcularGapPercentual(
        parseNumeroMonetario(salarioBrancos),
        parseNumeroMonetario(salarioNaoBrancos),
      ),
    [salarioBrancos, salarioNaoBrancos],
  )

  const textosEtapas = useMemo(
    () => (cicloAtual ? obterTextosEtapasCiclo(cicloAtual) : null),
    [cicloAtual],
  )

  const alertaEtapa = useMemo(() => {
    if (!textosEtapas) return ''
    return mensagemEtapaPendente(etapas, textosEtapas)
  }, [etapas, textosEtapas])
  const todasEtapasConcluidas =
    etapas.questionarioPreenchido && etapas.pdfBaixado && etapas.relatorioPublicado

  function atualizarFaixa(
    faixaId: FaixaCargoId,
    campo: keyof FaixaCargoDados,
    valorTexto: string,
  ) {
    if (camposSomenteLeitura) return

    const isMonetario = campo === 'salarioHomens' || campo === 'salarioMulheres'
    const isInteiro = campo === 'numHomens' || campo === 'numMulheres'
    const valorSanitizado = isMonetario
      ? sanitizarEntradaMonetaria(valorTexto)
      : isInteiro
        ? sanitizarEntradaInteira(valorTexto)
        : valorTexto
    const valorNumerico = isMonetario
      ? parseNumeroMonetario(valorSanitizado)
      : isInteiro
        ? parseNumeroInteiro(valorSanitizado)
        : parseNumero(valorSanitizado)

    setInputsFaixas((anterior) => ({
      ...anterior,
      [faixaId]: { ...anterior[faixaId], [campo]: valorSanitizado },
    }))
    setFaixas((anterior) => ({
      ...anterior,
      [faixaId]: { ...anterior[faixaId], [campo]: valorNumerico },
    }))
  }

  async function alternarQuestionarioPreenchido() {
    if (publicado || salvando || !cicloAtual) return

    const marcarPreenchido = !etapas.questionarioPreenchido

    if (!marcarPreenchido && !relatorioId) {
      setEtapas((anterior) => ({ ...anterior, questionarioPreenchido: false }))
      return
    }

    setEtapaSalvando(1)
    try {
      if (marcarPreenchido && !relatorioId) {
        await nextClient('/api/relatorio-semestral', {
          method: 'POST',
          body: JSON.stringify({
            ano: cicloAtual.ano,
            semestre: cicloAtual.semestre,
            etapaQuestionarioPreenchido: true,
          }),
        })
      } else if (relatorioId) {
        await nextClient(`/api/relatorio-semestral/${encodeURIComponent(relatorioId)}`, {
          method: 'PUT',
          body: JSON.stringify({ etapaQuestionarioPreenchido: marcarPreenchido }),
        })
      }

      await carregarPainel(true)
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao atualizar a etapa do questionário.'))
    } finally {
      setEtapaSalvando(null)
    }
  }

  async function alternarPdfBaixado() {
    if (publicado || salvando || !etapas.questionarioPreenchido) return

    const marcarBaixado = !etapas.pdfBaixado

    if (!relatorioId) {
      toast.warning('Marque o questionário como preenchido antes de continuar.')
      return
    }

    setEtapaSalvando(2)
    try {
      await nextClient(`/api/relatorio-semestral/${encodeURIComponent(relatorioId)}`, {
        method: 'PUT',
        body: JSON.stringify({ etapaPdfBaixado: marcarBaixado }),
      })

      await carregarPainel(true)
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao atualizar a etapa do PDF.'))
    } finally {
      setEtapaSalvando(null)
    }
  }

  async function alternarRelatorioPublicado() {
    if (publicado || salvando) return

    const marcarPublicado = !etapas.relatorioPublicado

    if (!relatorioId) {
      toast.warning('Marque o questionário como preenchido antes de publicar.')
      return
    }

    if (!marcarPublicado) {
      setEtapaSalvando(3)
      try {
        await nextClient(`/api/relatorio-semestral/${encodeURIComponent(relatorioId)}`, {
          method: 'PUT',
          body: JSON.stringify({ etapaRelatorioPublicado: false }),
        })
        await carregarPainel(true)
      } catch (e) {
        toast.danger(extrairMensagemErro(e, 'Erro ao atualizar a etapa de publicação.'))
      } finally {
        setEtapaSalvando(null)
      }
      return
    }

    if (!todosCamposPreenchidos(faixas, salarioBrancos, salarioNaoBrancos)) {
      toast.warning('Preencha todos os campos das tabelas antes de publicar o relatório.')
      return
    }

    const etapasPublicacao: EtapasRelatorio = {
      ...etapas,
      relatorioPublicado: true,
    }

    const payload = montarPayloadSalvar(
      etapasPublicacao,
      faixas,
      gapGenero,
      mulheresLideranca,
      gapRaca,
      salarioBrancos,
      salarioNaoBrancos,
    )

    setEtapaSalvando(3)
    try {
      await nextClient(`/api/relatorio-semestral/${encodeURIComponent(relatorioId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })

      await carregarPainel(true)
      toast.success('Relatório publicado com sucesso.')
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao salvar o relatório.'))
    } finally {
      setEtapaSalvando(null)
    }
  }

  return (
    <>
      <section style={{ backgroundColor: DRE_CORES.heroBg }} className="px-5 pb-10 pt-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <MenuInsightsDre ativa={abaAtiva} onChange={onAbaChange} />

          <header>
            <img className="mb-3 h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
            <h1 className="text-2xl font-normal leading-tight text-white sm:text-[1.85rem]">
              <span className="font-bold">
                Acompanhe os indicadores de equidade salarial da sua empresa e a conformidade com a
                Lei 14.611/2023.
              </span>{' '}
              Preencha os dados abaixo — os cálculos são automáticos.
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/90">
              <span>Iniciativa de Compliance</span>
              <span className="rounded-[4px] bg-[#CC9BDC] px-2 py-0.5 text-[10px] font-bold text-[#74218F]">
                Beta
              </span>
            </p>
          </header>

          {loading ? (
            <CicloRelatorioSkeleton />
          ) : erro ? (
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-center text-sm text-red-600">{erro}</p>
              <div className="mt-4 flex justify-center">
                <Button text="Tentar novamente" onClick={() => void carregarPainel()} />
              </div>
            </div>
          ) : cicloAtual ? (
            (() => {
              const textos = obterTextosEtapasCiclo(cicloAtual)

              return (
                <div className="rounded-lg bg-white p-4 shadow-sm">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h2 className="text-[25px] font-bold text-black">Ciclo do Relatório Semestral</h2>
                    <span
                      className="rounded px-2 py-1 text-[10px] font-bold uppercase text-[#1DA1F2] bg-[#D2ECFC]"
                    >
                      {cicloAtual.titulo}
                    </span>
                  </div>
                  <p className="mb-3 text-sm text-black font-medium">
                    O relatório oficial é gerado pelo MTE — não pela empresa (Lei 14.611/2023); Siga as 3
                    etapas abaixo.
                  </p>

                  <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
                    <EtapaCard
                      rotulo={textos.rotuloEtapa1}
                      titulo="Preencher questionário complementar"
                      detalhe="Acesse o Portal Emprega Brasil e responda o questionário sobre políticas de equidade e critérios de promoção."
                      checkboxLabel="Questionário preenchido"
                      checked={etapas.questionarioPreenchido}
                      onToggle={alternarQuestionarioPreenchido}
                      estado={obterEstadoEtapa(1, etapas)}
                      checkboxDesabilitado={publicado || salvando}
                      carregando={etapaSalvando === 1}
                      acao={
                        <BotaoGhost href={PORTAL_EMPREGA_BRASIL} ativo={obterEstadoEtapa(1, etapas) !== 'inativa'}>
                          Acessar portal emprega brasil
                        </BotaoGhost>
                      }
                    />
                    <EtapaCard
                      rotulo={textos.rotuloEtapa2}
                      titulo="Baixar PDF gerado pelo MTE"
                      detalhe="O MTE gera o PDF automaticamente com base no eSocial + questionário. Disponível para download no mesmo portal."
                      checkboxLabel="PDF baixado"
                      checked={etapas.pdfBaixado}
                      checkboxDesabilitado={publicado || salvando || !etapas.questionarioPreenchido}
                      carregando={etapaSalvando === 2}
                      onToggle={alternarPdfBaixado}
                      estado={obterEstadoEtapa(2, etapas)}
                      acao={
                        <BotaoGhost
                          ativo={obterEstadoEtapa(2, etapas) === 'ativa'}
                          disabled={true}
                        >
                          Fazer upload do pdf aqui
                        </BotaoGhost>
                      }
                    />
                    <EtapaCard
                      rotulo={textos.rotuloEtapa3}
                      titulo="Publicar nos canais da empresa"
                      detalhe={textos.detalheEtapa3}
                      checkboxLabel="Relatório publicado"
                      checked={etapas.relatorioPublicado}
                      checkboxDesabilitado={publicado || salvando || !etapas.pdfBaixado}
                      carregando={etapaSalvando === 3}
                      onToggle={alternarRelatorioPublicado}
                      estado={obterEstadoEtapa(3, etapas)}
                      acao={
                        <BotaoGhost
                          ativo={obterEstadoEtapa(3, etapas) === 'ativa'}
                          disabled={true}
                        >
                          Registrar publicação
                        </BotaoGhost>
                      }
                    />
                  </div>

                  {!publicado ? (
                    <div
                      className="mt-5 rounded-md px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-center"
                      style={{
                        backgroundColor: todasEtapasConcluidas
                          ? DRE_CORES.blindagemBg
                          : DRE_CORES.multaNr1Bg,
                        color: todasEtapasConcluidas ? DRE_CORES.blindagemText : DRE_CORES.multaNr1Text,
                      }}
                      role="status"
                    >
                      {alertaEtapa}
                    </div>
                  ) : null}

                  {publicado && cicloAtual.proximoRelatorioLabel ? (
                    <div
                      className="mt-3 rounded-md px-4 py-2 text-center text-[12px] font-medium uppercase"
                      style={{
                        backgroundColor: DRE_CORES.blindagemBg,
                        color: DRE_CORES.blindagemText,
                      }}
                      role="status"
                    >
                      Ciclo {cicloAtual.titulo} concluído. Próximo relatório:{' '}
                      {cicloAtual.proximoRelatorioLabel}.
                    </div>
                  ) : null}
                </div>
              )
            })()
          ) : null}
        </div>
      </section>

      <section className="bg-white px-5 py-10">
        <div className="mx-auto max-w-6xl space-y-8">
          {loading ? (
            <AppLoading text="Carregando indicadores..." />
          ) : erro ? null : (
            <>
              <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
                <CardMetrica
                  titulo="Gap Salarial — Gênero"
                  valor={formatarGapCard(gapGenero)}
                  descricao="Mulheres ganham menos que homens"
                  rodape="Média nacional: ±20%"
                />
                <CardMetrica
                  titulo="Mulheres em liderança"
                  valor={formatarGapCard(mulheresLideranca)}
                  descricao="Nos cargos de gestão e diretoria"
                  rodape="Meta recomendada: ≥40%"
                />
                <CardMetrica
                  titulo="Gap Salarial — Raça"
                  valor={formatarGapCard(gapRaca)}
                  descricao="Não-brancos ganham menos que brancos"
                  rodape="Média nacional: ±25%"
                />
              </div>

              <div
                className="rounded-lg border bg-white p-4 shadow-sm"
                style={{ borderColor: BORDA_CARD }}
              >
                <h2 className="text-[22px] font-bold text-black">Salário médio por faixa de cargo</h2>
                <p className="mt-1 text-[15px] text-black">
                  Preencha os valores mensais brutos. O gap é calculado automaticamente.
                </p>

                <div className="mt-3 overflow-x-auto overflow-y-hidden rounded-lg">
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead>
                      <tr style={{ backgroundColor: HEADER_TABELA }}>
                        <th className={CLASSE_HEADER_CELULA}>Faixa</th>
                        <th className={CLASSE_HEADER_CELULA}>Salário médio: homens</th>
                        <th className={CLASSE_HEADER_CELULA}>Salário médio: mulheres</th>
                        <th className={CLASSE_HEADER_CELULA}>Número de homens</th>
                        <th className={CLASSE_HEADER_CELULA}>Número de mulheres</th>
                        <th className={CLASSE_HEADER_GAP}>Gap salarial</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FAIXAS_CARGO.map(({ id, label }) => {
                        const faixa = faixas[id]
                        const gapFaixa = calcularGapPercentual(
                          faixa.salarioHomens,
                          faixa.salarioMulheres,
                        )
                        return (
                          <tr key={id} className="border-t" style={{ borderColor: BORDA_TABELA }}>
                            <td className={`${CLASSE_CELULA} font-bold text-black`}>{label}</td>
                            <td className={CLASSE_CELULA}>
                              <InputCelula
                                placeholder="Ex: R$1.000"
                                value={inputsFaixas[id].salarioHomens}
                                onChange={(valor) => atualizarFaixa(id, 'salarioHomens', valor)}
                                ariaLabel={`Salário médio homens — ${label}`}
                                disabled={camposSomenteLeitura}
                                tipo="monetario"
                              />
                            </td>
                            <td className={CLASSE_CELULA}>
                              <InputCelula
                                placeholder="Ex: R$1.000"
                                value={inputsFaixas[id].salarioMulheres}
                                onChange={(valor) => atualizarFaixa(id, 'salarioMulheres', valor)}
                                ariaLabel={`Salário médio mulheres — ${label}`}
                                disabled={camposSomenteLeitura}
                                tipo="monetario"
                              />
                            </td>
                            <td className={CLASSE_CELULA}>
                              <InputCelula
                                placeholder="Ex: 80"
                                value={inputsFaixas[id].numHomens}
                                onChange={(valor) => atualizarFaixa(id, 'numHomens', valor)}
                                ariaLabel={`Número de homens — ${label}`}
                                disabled={camposSomenteLeitura}
                                tipo="inteiro"
                              />
                            </td>
                            <td className={CLASSE_CELULA}>
                              <InputCelula
                                placeholder="Ex: 80"
                                value={inputsFaixas[id].numMulheres}
                                onChange={(valor) => atualizarFaixa(id, 'numMulheres', valor)}
                                ariaLabel={`Número de mulheres — ${label}`}
                                disabled={camposSomenteLeitura}
                                tipo="inteiro"
                              />
                            </td>
                            <td className={CLASSE_CELULA_GAP}>{formatarGap(gapFaixa)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div
                className="rounded-lg border bg-white p-4 shadow-sm"
                style={{ borderColor: BORDA_CARD }}
              >
                <h2 className="text-[22px] font-bold text-black">Gap salarial por Raça</h2>
                <p className="mt-1 text-[15px] text-black">
                  Exigido no relatório semestral (Lei 14.611/2023).{' '}
                  <span className="italic text-[#757575]">
                    *Requer que sua empresa tenha coletado autodeclaração racial dos colaboradores.
                  </span>
                </p>

                <div className="mt-4 overflow-x-auto overflow-y-hidden rounded-lg">
                  <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                    <thead>
                      <tr style={{ backgroundColor: HEADER_TABELA }}>
                        <th className={CLASSE_HEADER_CELULA}>Salário médio: brancos</th>
                        <th className={CLASSE_HEADER_CELULA}>Salário médio: não brancos</th>
                        <th className={CLASSE_HEADER_GAP}>Gap salarial</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t" style={{ borderColor: BORDA_TABELA }}>
                        <td className={CLASSE_CELULA}>
                          <InputCelula
                            placeholder="Ex: R$1.000"
                            value={salarioBrancos}
                            onChange={(valor) => {
                              if (camposSomenteLeitura) return
                              setSalarioBrancos(sanitizarEntradaMonetaria(valor))
                            }}
                            ariaLabel="Salário médio brancos"
                            disabled={camposSomenteLeitura}
                            tipo="monetario"
                          />
                        </td>
                        <td className={CLASSE_CELULA}>
                          <InputCelula
                            placeholder="Ex: R$1.000"
                            value={salarioNaoBrancos}
                            onChange={(valor) => {
                              if (camposSomenteLeitura) return
                              setSalarioNaoBrancos(sanitizarEntradaMonetaria(valor))
                            }}
                            ariaLabel="Salário médio não brancos"
                            disabled={camposSomenteLeitura}
                            tipo="monetario"
                          />
                        </td>
                        <td className={CLASSE_CELULA_GAP}>{formatarGap(gapRaca)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div
                className="rounded-lg border bg-white p-4 shadow-sm"
                style={{ borderColor: BORDA_CARD }}
              >
                <h2 className="text-[22px] font-bold text-black">Histórico de Relatórios</h2>
                <p className="mt-1 text-[15px] text-black">
                  Evolução dos indicadores de equidade ao longo dos relatórios semestrais.
                </p>

                <div className="mt-4 overflow-x-auto overflow-y-hidden rounded-lg">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr style={{ backgroundColor: HEADER_TABELA }}>
                        <th className={CLASSE_HEADER_CELULA}>Período</th>
                        <th className={CLASSE_HEADER_CELULA}>Gap por gênero</th>
                        <th className={CLASSE_HEADER_CELULA}>Gap por raça</th>
                        <th className={CLASSE_HEADER_CELULA}>Mulheres na liderança</th>
                        <th className={CLASSE_HEADER_CELULA}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {historico.length === 0 ? (
                        <tr className="border-t" style={{ borderColor: BORDA_TABELA }}>
                          <td
                            colSpan={5}
                            className={`${CLASSE_CELULA} text-center text-[#666666]`}
                          >
                            Nenhum relatório registrado ainda.
                          </td>
                        </tr>
                      ) : (
                        historico.map((item) => {
                          const badgeStatus = obterBadgeStatusHistorico(item.status)

                          return (
                            <tr
                              key={item.id}
                              className="border-t"
                              style={{ borderColor: BORDA_TABELA }}
                            >
                              <td className={`${CLASSE_CELULA} font-medium text-black`}>
                                {item.periodoLabel}
                              </td>
                              <td className={`${CLASSE_CELULA} text-[#666666]`}>
                                {formatarGap(item.gapSalarialGeneroPercentual)}
                              </td>
                              <td className={`${CLASSE_CELULA} text-[#666666]`}>
                                {formatarGap(item.gapSalarialRacaPercentual)}
                              </td>
                              <td className={`${CLASSE_CELULA} text-[#666666]`}>
                                {formatarGap(item.mulheresLiderancaPercentual)}
                              </td>
                              <td className={CLASSE_CELULA}>
                                <span
                                  className="rounded px-2 py-0.5 text-[10px] font-bold uppercase"
                                  style={{
                                    backgroundColor: badgeStatus.backgroundColor,
                                    color: badgeStatus.color,
                                  }}
                                >
                                  {badgeStatus.label}
                                </span>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}
