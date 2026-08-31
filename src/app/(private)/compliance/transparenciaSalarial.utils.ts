import type {
  FaixaCargoApi,
  RelatorioSemestralCicloAtual,
  RelatorioSemestralFaixaCargoInput,
  RelatorioSemestralPainel,
  RelatorioSemestralSalvarBody,
  RelatorioSemestralStatus,
} from '@/types/api/relatorio-semestral'
import { DRE_CORES } from './constants'

export const PORTAL_EMPREGA_BRASIL = 'https://servicos.mte.gov.br/empregador/#/login'

export const FAIXAS_CARGO = [
  { id: 'diretoria', label: 'Diretoria' },
  { id: 'gestao', label: 'Gestão' },
  { id: 'analista', label: 'Analista' },
  { id: 'operacional', label: 'Operacional' },
] as const

export type FaixaCargoId = (typeof FAIXAS_CARGO)[number]['id']

export const FAIXA_PARA_API: Record<FaixaCargoId, FaixaCargoApi> = {
  diretoria: 'DIRETORIA',
  gestao: 'GESTAO',
  analista: 'ANALISTA',
  operacional: 'OPERACIONAL',
}

export const FAIXA_DA_API: Record<FaixaCargoApi, FaixaCargoId> = {
  DIRETORIA: 'diretoria',
  GESTAO: 'gestao',
  ANALISTA: 'analista',
  OPERACIONAL: 'operacional',
}

export type FaixaCargoDados = {
  salarioHomens: number | null
  salarioMulheres: number | null
  numHomens: number | null
  numMulheres: number | null
}

export type EtapasRelatorio = {
  questionarioPreenchido: boolean
  pdfBaixado: boolean
  relatorioPublicado: boolean
}

export type EstadoEtapa = 'ativa' | 'concluida' | 'inativa'

export type NumeroEtapa = 1 | 2 | 3

export function obterEstadoEtapa(numero: number, etapas: EtapasRelatorio): EstadoEtapa {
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

export function criarFaixasVazias(): Record<FaixaCargoId, FaixaCargoDados> {
  return {
    diretoria: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    gestao: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    analista: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    operacional: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
  }
}

export function parseNumero(valor: string): number | null {
  const limpo = valor.replace(/\./g, '').replace(',', '.').trim()
  if (!limpo) return null
  const num = Number(limpo)
  return Number.isFinite(num) ? num : null
}

export function parseNumeroMonetario(valor: string): number | null {
  const num = parseNumero(valor)
  if (num == null) return null
  return Math.round(num * 100) / 100
}

export function parseNumeroInteiro(valor: string): number | null {
  const limpo = valor.replace(/\D/g, '')
  if (!limpo) return null
  const num = Number(limpo)
  return Number.isFinite(num) ? num : null
}

export function sanitizarEntradaMonetaria(valor: string): string {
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

export function sanitizarEntradaInteira(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function arredondarMonetario(valor: number | null | undefined): number | undefined {
  if (valor == null) return undefined
  return Math.round(valor * 100) / 100
}

export function calcularGapPercentual(referencia: number | null, comparado: number | null): number | null {
  if (referencia == null || comparado == null || referencia <= 0) return null
  return ((referencia - comparado) / referencia) * 100
}

export function arredondarPercentual(valor: number | null | undefined): number | undefined {
  if (valor == null) return undefined
  return Math.round(valor * 100) / 100
}

export function formatarGap(valor: number | null): string {
  if (valor == null) return '0.0%'
  return `${valor.toFixed(1)}%`
}

export function formatarGapCard(valor: number | null): string {
  if (valor == null) return '%'
  return `${Math.abs(valor).toFixed(1)}%`
}

export function obterBadgeStatusHistorico(status: RelatorioSemestralStatus): {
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

export function calcularGapGenero(faixas: Record<FaixaCargoId, FaixaCargoDados>): number | null {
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

export function calcularMulheresLideranca(faixas: Record<FaixaCargoId, FaixaCargoDados>): number | null {
  const gestao = faixas.gestao
  const diretoria = faixas.diretoria
  const mulheres = (gestao.numMulheres ?? 0) + (diretoria.numMulheres ?? 0)
  const homens = (gestao.numHomens ?? 0) + (diretoria.numHomens ?? 0)
  const total = mulheres + homens
  if (total === 0) return null
  return (mulheres / total) * 100
}

export function formatarMonetarioInput(valor: number | null | undefined): string {
  if (valor == null) return ''
  const arredondado = Math.round(valor * 100) / 100
  const [inteira, decimal] = arredondado.toFixed(2).split('.')
  const decimalSemZeros = decimal.replace(/0+$/, '')
  return decimalSemZeros ? `${inteira},${decimalSemZeros}` : inteira
}

export function formatarInteiroInput(valor: number | null | undefined): string {
  if (valor == null) return ''
  return String(Math.trunc(valor))
}

export function criarInputsFaixasVazios(): Record<FaixaCargoId, Record<keyof FaixaCargoDados, string>> {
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

export function aplicarFaixasDaApi(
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

export function todosCamposPreenchidos(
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

export function haValoresNasTabelas(
  faixas: Record<FaixaCargoId, FaixaCargoDados>,
  salarioBrancos: string,
  salarioNaoBrancos: string,
): boolean {
  if (parseNumeroMonetario(salarioBrancos) != null || parseNumeroMonetario(salarioNaoBrancos) != null) {
    return true
  }

  return FAIXAS_CARGO.some(({ id }) => {
    const faixa = faixas[id]
    return (
      faixa.salarioHomens != null ||
      faixa.salarioMulheres != null ||
      faixa.numHomens != null ||
      faixa.numMulheres != null
    )
  })
}

type DadosTabelasPayload = Pick<
  RelatorioSemestralSalvarBody,
  | 'gapSalarialGeneroPercentual'
  | 'mulheresLiderancaPercentual'
  | 'gapSalarialRacaPercentual'
  | 'salarioMedioBrancos'
  | 'salarioMedioNaoBrancos'
  | 'faixasCargo'
>

export function montarPayloadDadosTabelasParciais(
  faixas: Record<FaixaCargoId, FaixaCargoDados>,
  gapGenero: number | null,
  mulheresLideranca: number | null,
  gapRaca: number | null,
  salarioBrancos: string,
  salarioNaoBrancos: string,
): DadosTabelasPayload {
  const payload: DadosTabelasPayload = {}

  const gapGeneroArredondado = arredondarPercentual(gapGenero)
  if (gapGeneroArredondado !== undefined) {
    payload.gapSalarialGeneroPercentual = gapGeneroArredondado
  }

  const mulheresLiderancaArredondado = arredondarPercentual(mulheresLideranca)
  if (mulheresLiderancaArredondado !== undefined) {
    payload.mulheresLiderancaPercentual = mulheresLiderancaArredondado
  }

  const gapRacaArredondado = arredondarPercentual(gapRaca)
  if (gapRacaArredondado !== undefined) {
    payload.gapSalarialRacaPercentual = gapRacaArredondado
  }

  const salarioBrancosArredondado = arredondarMonetario(parseNumeroMonetario(salarioBrancos))
  if (salarioBrancosArredondado !== undefined) {
    payload.salarioMedioBrancos = salarioBrancosArredondado
  }

  const salarioNaoBrancosArredondado = arredondarMonetario(parseNumeroMonetario(salarioNaoBrancos))
  if (salarioNaoBrancosArredondado !== undefined) {
    payload.salarioMedioNaoBrancos = salarioNaoBrancosArredondado
  }

  const faixasCargo = FAIXAS_CARGO.flatMap(({ id }) => {
    const faixa = faixas[id]
    const item: RelatorioSemestralFaixaCargoInput = { faixa: FAIXA_PARA_API[id] }
    let temValor = false

    const salarioHomens = arredondarMonetario(faixa.salarioHomens)
    if (salarioHomens !== undefined) {
      item.salarioMedioHomens = salarioHomens
      temValor = true
    }

    const salarioMulheres = arredondarMonetario(faixa.salarioMulheres)
    if (salarioMulheres !== undefined) {
      item.salarioMedioMulheres = salarioMulheres
      temValor = true
    }

    if (faixa.numHomens != null) {
      item.quantidadeHomens = faixa.numHomens
      temValor = true
    }

    if (faixa.numMulheres != null) {
      item.quantidadeMulheres = faixa.numMulheres
      temValor = true
    }

    const gapFaixa = arredondarPercentual(
      calcularGapPercentual(faixa.salarioHomens, faixa.salarioMulheres),
    )
    if (gapFaixa !== undefined) {
      item.gapSalarial = gapFaixa
      temValor = true
    }

    return temValor ? [item] : []
  })

  if (faixasCargo.length > 0) {
    payload.faixasCargo = faixasCargo
  }

  return payload
}

export function montarPayloadEtapaComDadosOpcionais(
  etapa: Pick<
    RelatorioSemestralSalvarBody,
    'etapaQuestionarioPreenchido' | 'etapaPdfBaixado' | 'etapaRelatorioPublicado'
  >,
  faixas: Record<FaixaCargoId, FaixaCargoDados>,
  gapGenero: number | null,
  mulheresLideranca: number | null,
  gapRaca: number | null,
  salarioBrancos: string,
  salarioNaoBrancos: string,
): RelatorioSemestralSalvarBody {
  if (!haValoresNasTabelas(faixas, salarioBrancos, salarioNaoBrancos)) {
    return etapa
  }

  return {
    ...etapa,
    ...montarPayloadDadosTabelasParciais(
      faixas,
      gapGenero,
      mulheresLideranca,
      gapRaca,
      salarioBrancos,
      salarioNaoBrancos,
    ),
  }
}

export function montarPayloadSalvar(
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

export type TextosEtapasCiclo = {
  rotuloEtapa1: string
  rotuloEtapa2: string
  rotuloEtapa3: string
  detalheEtapa3: string
  alertaEtapa1: string
  alertaEtapa3: string
}

export function obterUltimoDiaFevereiro(ano: number): number {
  return new Date(ano, 2, 0).getDate()
}

export function obterTextosEtapasCiclo(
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

export function mensagemEtapaPendente(etapas: EtapasRelatorio, textos: TextosEtapasCiclo): string {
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
