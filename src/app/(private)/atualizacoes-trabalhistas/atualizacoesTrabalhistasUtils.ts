import type {
  AtualizacaoTrabalhistaCard,
  AtualizacaoTrabalhistaFeed,
  AtualizacaoTrabalhistaLink,
  CategoriaAtualizacaoCatalogo,
  CategoriaAtualizacaoVinculo,
  TotalPorCategoria,
  OrdemAtualizacaoTrabalhista,
  OrgaoAtualizacao,
  TipoAtualizacaoTrabalhista,
} from '@/types/api/atualizacao-trabalhista'

const MESES = [
  'JANEIRO',
  'FEVEREIRO',
  'MARÇO',
  'ABRIL',
  'MAIO',
  'JUNHO',
  'JULHO',
  'AGOSTO',
  'SETEMBRO',
  'OUTUBRO',
  'NOVEMBRO',
  'DEZEMBRO',
] as const

function registro(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function texto(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function numero(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Number(value)
  }
  return null
}

function desembrulhar(payload: unknown): unknown {
  const obj = registro(payload)
  if (obj && 'data' in obj) return obj.data
  return payload
}

function listaDe(payload: unknown): unknown[] {
  const data = desembrulhar(payload)
  if (Array.isArray(data)) return data
  const obj = registro(data)
  if (obj && Array.isArray(obj.itens)) return obj.itens
  return []
}

export function formatarDataPublicacao(iso: string | null | undefined): string | null {
  if (!iso) return null
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return null
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(data)
  const dia = partes.find((p) => p.type === 'day')?.value
  const mes = numero(partes.find((p) => p.type === 'month')?.value)
  const ano = partes.find((p) => p.type === 'year')?.value
  if (!dia || !mes || mes < 1 || mes > 12 || !ano) return null
  return `${dia} ${MESES[mes - 1]} ${ano}`
}

export function urlHttp(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function lerCategoriasPerfil(payload: unknown): CategoriaAtualizacaoVinculo[] {
  const data = registro(desembrulhar(payload))
  const lista = data?.categoriasAtualizacao
  if (!Array.isArray(lista)) return []
  const vistas = new Set<string>()
  const categorias: CategoriaAtualizacaoVinculo[] = []
  for (const item of lista) {
    const obj = registro(item)
    const id = texto(obj?.id)
    const codigo = texto(obj?.codigo)
    if (!obj || !id || !codigo || vistas.has(id)) continue
    vistas.add(id)
    categorias.push({
      id,
      codigo,
      nome: texto(obj.nome) ?? codigo,
      descricao: texto(obj.descricao),
    })
  }
  return categorias
}

export function lerCatalogo(payload: unknown): CategoriaAtualizacaoCatalogo[] {
  const catalogo: CategoriaAtualizacaoCatalogo[] = []
  for (const item of listaDe(payload)) {
    const obj = registro(item)
    const id = texto(obj?.id)
    const codigo = texto(obj?.codigo)
    if (!obj || !id || !codigo) continue
    catalogo.push({
      id,
      codigo,
      nome: texto(obj.nome) ?? codigo,
      descricao: texto(obj.descricao),
      ordem: numero(obj.ordem) ?? Number.MAX_SAFE_INTEGER,
    })
  }
  return catalogo
}

export function montarCategorias(
  perfil: CategoriaAtualizacaoVinculo[],
  catalogo: CategoriaAtualizacaoCatalogo[],
): CategoriaAtualizacaoCatalogo[] {
  const porId = new Map(catalogo.map((item) => [item.id, item]))
  const porCodigo = new Map(catalogo.map((item) => [item.codigo, item]))
  return perfil
    .map((item) => {
      const doCatalogo = porId.get(item.id) ?? porCodigo.get(item.codigo)
      return {
        id: item.id,
        codigo: doCatalogo?.codigo ?? item.codigo,
        nome: doCatalogo?.nome ?? item.nome,
        descricao: doCatalogo?.descricao ?? item.descricao ?? null,
        ordem: doCatalogo?.ordem ?? Number.MAX_SAFE_INTEGER,
      }
    })
    .sort(
      (a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR'),
    )
}

export function lerOrgaos(payload: unknown): OrgaoAtualizacao[] {
  const orgaos: OrgaoAtualizacao[] = []
  for (const item of listaDe(payload)) {
    const obj = registro(item)
    const id = texto(obj?.id)
    const codigo = texto(obj?.codigo)
    if (!obj || !id || !codigo) continue
    orgaos.push({
      id,
      codigo,
      nome: texto(obj.nome) ?? codigo,
      ordem: numero(obj.ordem) ?? Number.MAX_SAFE_INTEGER,
    })
  }
  return orgaos.sort(
    (a, b) => a.ordem - b.ordem || a.codigo.localeCompare(b.codigo, 'pt-BR'),
  )
}

function lerLinks(value: unknown): AtualizacaoTrabalhistaLink[] {
  if (!Array.isArray(value)) return []
  const links: AtualizacaoTrabalhistaLink[] = []
  for (const item of value) {
    const obj = registro(item)
    const url = texto(obj?.url)
    if (!url || !urlHttp(url)) continue
    links.push({ url, ordem: numero(obj?.ordem) ?? 0 })
  }
  return links.sort((a, b) => a.ordem - b.ordem)
}

function lerCard(value: unknown, indice: number): AtualizacaoTrabalhistaCard | null {
  const obj = registro(value)
  const titulo = texto(obj?.titulo)
  if (!obj || !titulo) return null
  const orgaos = Array.isArray(obj.orgaos)
    ? obj.orgaos
        .map((orgao) => texto(registro(orgao)?.codigo))
        .filter((codigo): codigo is string => Boolean(codigo))
    : []
  return {
    id: texto(obj.id) ?? `noticia-${indice}`,
    titulo,
    resumo: texto(obj.resumo) ?? '',
    dataPublicacao: formatarDataPublicacao(texto(obj.dataPublicacao)),
    orgaosLabel: orgaos.join(' · '),
    links: lerLinks(obj.links),
  }
}

function lerTotaisPorCategoria(value: unknown): TotalPorCategoria[] | null {
  if (!Array.isArray(value)) return null
  const totais: TotalPorCategoria[] = []
  for (const item of value) {
    const obj = registro(item)
    const codigo = texto(obj?.codigo)
    const total = numero(obj?.total)
    if (!codigo || total == null || total < 0) continue
    totais.push({ codigo, total })
  }
  return totais
}

export function lerFeed(payload: unknown): AtualizacaoTrabalhistaFeed {
  const data = registro(desembrulhar(payload))
  const brutos = Array.isArray(data?.itens) ? data.itens : []
  const itens = brutos
    .map((item, indice) => lerCard(item, indice))
    .filter((item): item is AtualizacaoTrabalhistaCard => item != null)
  const pageSize = numero(data?.pageSize) ?? 12
  const total = numero(data?.total) ?? itens.length
  const totalPagesInformado = numero(data?.totalPages)
  const totalPages =
    totalPagesInformado != null && totalPagesInformado > 0
      ? totalPagesInformado
      : total > 0
        ? Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
        : 0
  return {
    itens,
    totalPages,
    totaisPorCategoria: lerTotaisPorCategoria(data?.totaisPorCategoria),
  }
}

export function montarQueryFeed(input: {
  tipo: TipoAtualizacaoTrabalhista
  ordem: OrdemAtualizacaoTrabalhista
  page: number
  categoriaCodigo: string | null
  orgaoCodigo: string | null
  q: string
}): string {
  const qs = new URLSearchParams()
  qs.set('tipo', input.tipo)
  qs.set('ordem', input.ordem)
  qs.set('page', String(Math.max(1, input.page)))
  qs.set('pageSize', '12')
  if (input.categoriaCodigo) qs.set('categoriaCodigo', input.categoriaCodigo)
  if (input.orgaoCodigo) qs.set('orgaoCodigo', input.orgaoCodigo)
  const q = input.q.trim()
  if (q) qs.set('q', q)
  return qs.toString()
}

export function textoMonitorando(codigos: string[], descricao: string | null): string | null {
  const lista = codigos.filter(Boolean).join(' · ')
  const resto = descricao?.replace(/^Monitorando\s+/i, '').trim() ?? ''
  if (lista && resto) return `Monitorando ${lista} — ${resto}`
  if (lista) return `Monitorando ${lista}`
  if (descricao?.trim()) return descricao.trim()
  return null
}
