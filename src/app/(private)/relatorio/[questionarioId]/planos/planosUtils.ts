import { formatQuestionarioDataDiaMesAnoPtBR } from '@/app/service/questionarioDataFormat'
import type { PeriodicidadeRevisaoPlano } from '@/types/models/periodicidade-revisao-plano'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

export function extrairData<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export function formatarDataPtBR(valor?: string | Date | null): string {
  if (valor == null || valor === '') return '—'
  if (typeof valor === 'string') {
    const f = formatQuestionarioDataDiaMesAnoPtBR(valor)
    return f || '—'
  }
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }
  return '—'
}

export function formatarDataHoraPtBR(valor?: string | Date | null): string {
  if (valor == null || valor === '') return '—'
  const d = typeof valor === 'string' ? new Date(valor) : valor
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Exibe o timestamp ISO do registro (ex.: 2026-06-01T14:30:00). */
export function formatarTimestamp(valor?: string | Date | null): string {
  if (valor == null || valor === '') return '—'
  if (typeof valor === 'string') {
    const t = valor.trim()
    if (!t) return '—'
    if (/^\d{4}-\d{2}-\d{2}T/.test(t)) return t.slice(0, 19)
    const d = new Date(t)
    return Number.isNaN(d.getTime()) ? t : d.toISOString().slice(0, 19)
  }
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toISOString().slice(0, 19)
  }
  return '—'
}

export const ANO_DATA_MIN = 1900
export const ANO_DATA_MAX = 2100
export const DATA_INPUT_MIN = `${ANO_DATA_MIN}-01-01`
export const DATA_INPUT_MAX = `${ANO_DATA_MAX}-12-31`

function dataCalendarioValida(ano: number, mes: number, dia: number): boolean {
  if (ano < ANO_DATA_MIN || ano > ANO_DATA_MAX) return false
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false
  const d = new Date(ano, mes - 1, dia)
  return d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia
}

export function formatDateInput(valor?: string | Date | null): string {
  if (valor == null || valor === '') return ''
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}/.test(valor.trim())) {
    const iso = valor.trim().slice(0, 10)
    const [ano, mes, dia] = iso.split('-').map(Number)
    return dataCalendarioValida(ano, mes, dia) ? iso : ''
  }
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    const iso = valor.toISOString().slice(0, 10)
    const [ano, mes, dia] = iso.split('-').map(Number)
    return dataCalendarioValida(ano, mes, dia) ? iso : ''
  }
  const d = new Date(String(valor))
  if (Number.isNaN(d.getTime())) return ''
  const iso = d.toISOString().slice(0, 10)
  const [ano, mes, dia] = iso.split('-').map(Number)
  return dataCalendarioValida(ano, mes, dia) ? iso : ''
}

export function mascaraDataDiaMesAno(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 8)
  if (digitos.length <= 2) return digitos
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`
}

export function parseDataDiaMesAno(valor: string): { ano: number; mes: number; dia: number } | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor.trim())
  if (!m) return null
  const dia = Number(m[1])
  const mes = Number(m[2])
  const ano = Number(m[3])
  if (!dataCalendarioValida(ano, mes, dia)) return null
  return { ano, mes, dia }
}

export function isoParaDataDiaMesAno(valor?: string | Date | null): string {
  const iso = formatDateInput(valor)
  if (!iso) return ''
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

export function dataDiaMesAnoParaIso(data: string): string | null {
  const partes = parseDataDiaMesAno(data)
  if (!partes) return null
  const { ano, mes, dia } = partes
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}T00:00:00`
}

export function dataRevisaoValida(valor: string): boolean {
  return parseDataDiaMesAno(valor) !== null
}

export function dataDiaMesAnoParaInputDate(valor: string): string {
  const partes = parseDataDiaMesAno(valor)
  if (!partes) return ''
  const { ano, mes, dia } = partes
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

export function dataInputParaIso(data: string): string {
  const iso = dataDiaMesAnoParaIso(data)
  if (iso) return iso
  const t = data.trim()
  if (!t) return ''
  const partes = formatDateInput(t)
  return partes ? `${partes}T00:00:00` : ''
}

const PERIODICIDADE_LABEL: Record<PeriodicidadeRevisaoPlano, string> = {
  ANUAL: '12 meses',
  SEMESTRAL: '6 meses',
  TRIMESTRAL: '3 meses',
  PERSONALIZADA: 'Personalizada',
}

export const OPCOES_PERIODICIDADE_REVISAO: {
  valor: PeriodicidadeRevisaoPlano
  titulo: string
  descricao: string
}[] = [
  {
    valor: 'ANUAL',
    titulo: '12 meses',
    descricao: 'Padrão para empresas sem Riscos Psicossociais elevados',
  },
  {
    valor: 'SEMESTRAL',
    titulo: '6 meses',
    descricao: 'Empresas com Riscos altos ou histórico de afastamentos',
  },
  {
    valor: 'TRIMESTRAL',
    titulo: '3 meses',
    descricao: 'Acompanhamento intensivo após corretiva crítica',
  },
  {
    valor: 'PERSONALIZADA',
    titulo: 'Personalizada',
    descricao: 'Definir data específica',
  },
]

export function labelPeriodicidade(valor?: PeriodicidadeRevisaoPlano | null): string {
  if (!valor) return '—'
  return PERIODICIDADE_LABEL[valor] ?? valor
}

const MESES_POR_PERIODICIDADE: Record<
  Exclude<PeriodicidadeRevisaoPlano, 'PERSONALIZADA'>,
  number
> = {
  ANUAL: 12,
  SEMESTRAL: 6,
  TRIMESTRAL: 3,
}

export function somarMesesDataBase(dataBase: Date, meses: number): Date {
  const data = new Date(dataBase.getFullYear(), dataBase.getMonth(), dataBase.getDate())
  data.setMonth(data.getMonth() + meses)
  return data
}

/** Calcula a próxima revisão a partir de hoje + meses da periodicidade. */
export function calcularProximaRevisaoIso(
  periodicidade: PeriodicidadeRevisaoPlano,
  dataBase: Date = new Date(),
): string | null {
  if (periodicidade === 'PERSONALIZADA') return null
  const meses = MESES_POR_PERIODICIDADE[periodicidade]
  const proxima = somarMesesDataBase(dataBase, meses)
  const ano = proxima.getFullYear()
  const mes = String(proxima.getMonth() + 1).padStart(2, '0')
  const dia = String(proxima.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}T00:00:00`
}

export function proximoStatusAcao(status: StatusPlanoAcaoAcao): StatusPlanoAcaoAcao | null {
  if (status === 'PENDENTE' || status === 'ATRASADA') return 'EM_CURSO'
  if (status === 'EM_CURSO') return 'CONCLUIDA'
  return null
}

export function labelAcaoStatus(status: StatusPlanoAcaoAcao): string {
  if (status === 'PENDENTE') return 'INICIAR AGORA'
  if (status === 'ATRASADA') return 'RETOMAR'
  if (status === 'EM_CURSO') return 'CONCLUIR'
  return 'CONCLUÍDA'
}

export const OPCOES_STATUS_ACAO: { valor: StatusPlanoAcaoAcao; label: string }[] = [
  { valor: 'PENDENTE', label: 'INICIAR AGORA' },
  { valor: 'EM_CURSO', label: 'EM CURSO' },
  { valor: 'CONCLUIDA', label: 'CONCLUÍDA' },
]

export function labelBadgeStatus(status: StatusPlanoAcaoAcao): string {
  if (status === 'PENDENTE') return 'INICIAR AGORA'
  if (status === 'ATRASADA') return 'ATRASADA'
  if (status === 'EM_CURSO') return 'EM CURSO'
  return 'CONCLUÍDA'
}

export function classesBadgeOrigem(origem: 'AUTO' | 'MANUAL'): string {
  const base =
    'inline-flex h-6 w-20 shrink-0 items-center justify-center rounded text-center text-xs font-semibold uppercase'
  if (origem === 'MANUAL') return `${base} bg-[#D2ECFC] text-[#1DA1F2]`
  return `${base} bg-slate-100 text-slate-600`
}

export function classesBadgeStatus(status: StatusPlanoAcaoAcao): string {
  const base =
    'inline-flex h-8 w-32 shrink-0 items-center justify-center rounded text-center text-xs font-bold uppercase tracking-wide'
  if (status === 'CONCLUIDA') return `${base} bg-[#A7F3D0] text-[#047857]`
  if (status === 'EM_CURSO') return `${base} bg-[#D2ECFC] text-[#1DA1F2]`
  if (status === 'ATRASADA') return `${base} bg-[#FBDCEA] text-[#E21571]`
  return `${base} bg-[#F5F5F5] text-[#1DA1F2]`
}
