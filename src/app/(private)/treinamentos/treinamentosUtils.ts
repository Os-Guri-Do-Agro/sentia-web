import type {
  ApiSuccess,
  StatusProgressoTreinamento,
} from '@/types/api/treinamento'

export type StatusTreinamentoUi = 'nao_iniciado' | 'em_curso' | 'concluido'

const GERENTE_CORES = [
  { corBg: '#E8D5F2', corTexto: '#6B3A8A' },
  { corBg: '#D5F0E3', corTexto: '#2D6B4F' },
  { corBg: '#D5E8F7', corTexto: '#2A5A8A' },
  { corBg: '#F7E0D5', corTexto: '#8A4A2A' },
  { corBg: '#FDE8F0', corTexto: '#9A3A5C' },
  { corBg: '#FFF3D6', corTexto: '#8A6A20' },
  { corBg: '#E0E7FF', corTexto: '#3A4A8A' },
  { corBg: '#D5F5F0', corTexto: '#2A6B5F' },
] as const

export function unwrapApiData<T>(raw: T | ApiSuccess<T>): T {
  if (raw && typeof raw === 'object' && 'data' in raw) {
    return (raw as ApiSuccess<T>).data
  }
  return raw as T
}

export function statusApiParaUi(
  status: StatusProgressoTreinamento,
): StatusTreinamentoUi {
  switch (status) {
    case 'CONCLUIDO':
      return 'concluido'
    case 'EM_CURSO':
      return 'em_curso'
    default:
      return 'nao_iniciado'
  }
}

export function iniciaisDeNome(nome: string): string {
  const parts = nome.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}

export function corGerentePorIndice(index: number) {
  return GERENTE_CORES[index % GERENTE_CORES.length]
}

export function formatarDataBr(iso: string | null | undefined): string {
  if (!iso) return 'DD/MM/AAAA'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'DD/MM/AAAA'
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}
