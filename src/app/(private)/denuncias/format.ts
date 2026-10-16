import { rotuloComunicacao, rotuloFrequencia } from '@/app/components/denuncia/denunciaFormat'

/** Um terço dos 30 dias de referência (Lei 14.457/22). Abaixo disso o prazo fica laranja. */
export const LIMITE_DIAS_ALERTA = 10

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const MESES_CURTOS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

const MESES_TIMELINE = [
  'jan.',
  'fev.',
  'mar.',
  'abr.',
  'mai.',
  'jun.',
  'jul.',
  'ago.',
  'set.',
  'out.',
  'nov.',
  'dez.',
]

const COR_ALERTA = '#E8893A'

export function hojeSaoPaulo() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date())
  const ler = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((parte) => parte.type === tipo)?.value ?? '0')
  return { ano: ler('year'), mes: ler('month'), dia: ler('day') }
}

export function nomeMes(mes: number) {
  return MESES[mes - 1] ?? ''
}

export function prazoEmAlerta(diasRestantes: number | null, prazoRotulo: string | null) {
  if (prazoRotulo) return true
  return diasRestantes != null && diasRestantes <= LIMITE_DIAS_ALERTA
}

export function classePrazo(diasRestantes: number | null, prazoRotulo: string | null) {
  return prazoEmAlerta(diasRestantes, prazoRotulo) ? 'font-medium' : 'text-black'
}

export function corPrazo(diasRestantes: number | null, prazoRotulo: string | null) {
  return prazoEmAlerta(diasRestantes, prazoRotulo) ? COR_ALERTA : '#000000'
}

export function textoPrazo(diasRestantes: number | null, prazoRotulo: string | null) {
  if (prazoRotulo) return prazoRotulo
  if (diasRestantes == null) return '—'
  if (diasRestantes < 0) return 'Prazo vencido'
  if (diasRestantes === 0) return 'Vence hoje'
  if (diasRestantes === 1) return '1 dia restante'
  return `${diasRestantes} dias restantes`
}

function prefixoCalendario(valor: string | null | undefined) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor ?? '')
  if (!match) return null
  return { ano: Number(match[1]), mes: Number(match[2]), dia: Number(match[3]) }
}

function partesInstante(valor: string, timeZone?: string) {
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return prefixoCalendario(valor)
  const partes = new Intl.DateTimeFormat('en-US', {
    ...(timeZone ? { timeZone } : {}),
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(data)
  const ler = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((parte) => parte.type === tipo)?.value ?? '0')
  return { ano: ler('year'), mes: ler('month'), dia: ler('day'), hora: ler('hour'), minuto: ler('minute') }
}

export function formatarPrazoLimite(recebidaEm: string | null | undefined) {
  const data = prefixoCalendario(recebidaEm)
  if (!data) return ''
  const limite = new Date(data.ano, data.mes - 1, data.dia + 30)
  const dia = limite.getDate()
  const mes = MESES_CURTOS[limite.getMonth()] ?? ''
  return `${dia} ${mes} ${limite.getFullYear()}`
}

export function formatarDataBarra(valor: string | null | undefined) {
  const data = prefixoCalendario(valor)
  if (!data) return '—'
  const dia = String(data.dia).padStart(2, '0')
  const mes = String(data.mes).padStart(2, '0')
  return `${dia}/${mes}/${data.ano}`
}

export function formatarDataExtenso(valor: string | null | undefined) {
  const data = prefixoCalendario(valor)
  if (!data) return '—'
  return `${data.dia} ${nomeMes(data.mes)} ${data.ano}`
}

export function formatarEmissao(valor: string | null | undefined) {
  if (!valor) return '—'
  const data = partesInstante(valor, 'America/Sao_Paulo')
  if (!data) return '—'
  return `${data.dia} ${MESES_CURTOS[data.mes - 1] ?? ''} ${data.ano}`
}

export function formatarTimeline(valor: string | null | undefined) {
  if (!valor) return ''
  const data = partesInstante(valor)
  if (!data) return ''
  const hora = String('hora' in data ? data.hora : 0).padStart(2, '0')
  const minuto = String('minuto' in data ? data.minuto : 0).padStart(2, '0')
  return `${data.dia} ${MESES_TIMELINE[data.mes - 1] ?? ''} ${data.ano} · ${hora}:${minuto}`
}

export function formatarTamanho(bytes: number | null | undefined) {
  if (bytes == null || Number.isNaN(bytes)) return ''
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))}K`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

export function rotuloModalidade(modalidade: string | null, anonima: boolean) {
  if (anonima || modalidade === 'ANONIMA') return 'Anônima'
  if (modalidade === 'IDENTIFICADO') return 'Identificado'
  return modalidade || '—'
}

export function rotuloStatus(status: string) {
  switch (status) {
    case 'NAO_INICIADA':
      return 'Não iniciada'
    case 'EM_INVESTIGACAO':
      return 'Investigação'
    case 'PRAZO_CRITICO':
      return 'Prazo crítico'
    case 'CONCLUIDA':
      return 'Concluída'
    case 'ARQUIVADA':
      return 'Arquivada'
    default:
      return status
  }
}

export function estiloStatus(status: string) {
  switch (status) {
    case 'NAO_INICIADA':
      return { backgroundColor: '#F5F5F5', color: '#6F4ABF' }
    case 'EM_INVESTIGACAO':
      return { backgroundColor: '#D2ECFC', color: '#1DA1F2' }
    case 'PRAZO_CRITICO':
      return { backgroundColor: '#FFEDD5', color: '#EA580C' }
    case 'CONCLUIDA':
      return { backgroundColor: '#E4FBF0', color: '#047857' }
    case 'ARQUIVADA':
      return { backgroundColor: '#EBEBEB', color: '#000000' }
    default:
      return { backgroundColor: '#F3F4F6', color: '#374151' }
  }
}

const CORES_AVATAR = ['#7C6AA5', '#5B8DEF', '#C084FC', '#5EC8D8', '#A8A29E', '#E08A3C', '#6B8F71']

export function corAvatar(iniciais: string) {
  let hash = 0
  for (const char of iniciais) hash = (hash + char.charCodeAt(0) * 17) % CORES_AVATAR.length
  return CORES_AVATAR[hash] ?? CORES_AVATAR[0]
}

export function denunciaSomenteLeitura(situacao: string) {
  return situacao === 'CONCLUIDA' || situacao === 'ARQUIVADA'
}

export function textoCampo(valor: string | null | undefined) {
  const texto = valor?.trim()
  return texto ? texto : 'Sem resposta'
}

export function textoFrequencia(valor: string | null) {
  if (!valor) return 'Sem resposta'
  return rotuloFrequencia(valor)
}

export function textoComunicacao(valor: string | null) {
  if (!valor) return 'Sem resposta'
  return rotuloComunicacao(valor)
}

export function dataIsoDePartes(ano: number, mes: number, dia: number) {
  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

export function dataBarraDeIso(iso: string) {
  const [ano, mes, dia] = iso.split('-')
  if (!ano || !mes || !dia) return iso
  return `${dia}/${mes}/${ano}`
}

export function chaveData(ano: number, mes: number, dia: number) {
  return ano * 10000 + mes * 100 + dia
}
