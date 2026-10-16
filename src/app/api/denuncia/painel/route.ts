import { proxyPainel } from '@/app/api/denuncia/_lib'

const STATUS = new Set([
  'NAO_INICIADA',
  'EM_INVESTIGACAO',
  'PRAZO_CRITICO',
  'CONCLUIDA',
  'ARQUIVADA',
])

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const qs = new URLSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') ?? '20') || 20))
  qs.set('page', String(page))
  qs.set('pageSize', String(pageSize))

  const protocolo = searchParams.get('protocolo')?.trim()
  if (protocolo) qs.set('protocolo', protocolo.slice(0, 40))

  const responsavelId = searchParams.get('responsavelId')?.trim()
  if (responsavelId) qs.set('responsavelId', responsavelId)

  const categoriaId = searchParams.get('categoriaId')?.trim()
  if (categoriaId) qs.set('categoriaId', categoriaId)

  const status = searchParams.get('status')?.trim().toUpperCase()
  if (status && STATUS.has(status)) qs.set('status', status)

  return proxyPainel(`/denuncia/painel?${qs.toString()}`)
}
