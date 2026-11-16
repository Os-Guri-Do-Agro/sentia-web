import type {
  ArquivoPainel,
  DenunciaDetalhe,
  DenunciaListaItem,
  EtapaPainel,
  ListaDenuncias,
  RelatorioDenuncias,
  ResponsavelPainel,
  VisaoGeralDenuncias,
} from '@/types/denunciaPainel'
import { extrairData } from '@/utils/extrairData'

function texto(valor: unknown) {
  return typeof valor === 'string' && valor.trim() ? valor.trim() : null
}

function numero(valor: unknown) {
  return typeof valor === 'number' && Number.isFinite(valor) ? valor : null
}

function booleano(valor: unknown) {
  return valor === true
}

export function normalizarArquivo(raw: unknown): ArquivoPainel | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const id = texto(item.id)
  if (!id) return null
  return {
    id,
    nomeArquivo: texto(item.nomeArquivo) ?? texto(item.nome) ?? 'Arquivo',
    contentType: texto(item.contentType),
    tamanhoBytes: numero(item.tamanhoBytes) ?? numero(item.tamanho),
  }
}

function normalizarResponsavel(raw: unknown): ResponsavelPainel | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const id = texto(item.id)
  const nome = texto(item.nome)
  if (!id || !nome) return null
  const iniciais = texto(item.iniciais) ?? nome.slice(0, 2).toUpperCase()
  return {
    id,
    nome,
    iniciais,
    email: texto(item.email),
    cargo: texto(item.cargo),
  }
}

export function normalizarItemLista(raw: unknown): DenunciaListaItem | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const id = texto(item.id)
  const protocolo = texto(item.protocolo)
  if (!id || !protocolo) return null
  const categoriaRaw = item.categoria
  let categoria: DenunciaListaItem['categoria'] = null
  if (categoriaRaw && typeof categoriaRaw === 'object') {
    const categoriaItem = categoriaRaw as Record<string, unknown>
    const categoriaId = texto(categoriaItem.id)
    const titulo = texto(categoriaItem.titulo)
    if (categoriaId && titulo) categoria = { id: categoriaId, titulo }
  }
  return {
    id,
    protocolo,
    categoria,
    recebidaEm: texto(item.recebidaEm),
    responsavel: normalizarResponsavel(item.responsavel),
    situacao: texto(item.situacao) ?? 'RECEBIDA',
    statusExibicao: texto(item.statusExibicao) ?? 'NAO_INICIADA',
    diasRestantes: numero(item.diasRestantes),
    prazoRotulo: texto(item.prazoRotulo),
  }
}

export function normalizarLista(payload: unknown): ListaDenuncias {
  const data = extrairData(payload as ListaDenuncias | { data: ListaDenuncias })
  const bruto = (data ?? {}) as Record<string, unknown>
  const itens = Array.isArray(bruto.itens)
    ? bruto.itens.map(normalizarItemLista).filter((item): item is DenunciaListaItem => item != null)
    : []
  return {
    itens,
    total: numero(bruto.total) ?? itens.length,
    page: numero(bruto.page) ?? 1,
    pageSize: numero(bruto.pageSize) ?? 20,
    totalPages: numero(bruto.totalPages) ?? 1,
  }
}

export function normalizarVisao(payload: unknown): VisaoGeralDenuncias {
  const data = extrairData(payload as VisaoGeralDenuncias | { data: VisaoGeralDenuncias })
  const bruto = (data ?? {}) as Record<string, unknown>
  const requeremAtencao = Array.isArray(bruto.requeremAtencao)
    ? bruto.requeremAtencao
        .map(normalizarItemLista)
        .filter((item): item is DenunciaListaItem => item != null)
    : []
  return {
    total: numero(bruto.total) ?? 0,
    naoIniciadas: numero(bruto.naoIniciadas) ?? 0,
    emInvestigacao: numero(bruto.emInvestigacao) ?? 0,
    prazoCritico: numero(bruto.prazoCritico) ?? 0,
    concluidas: numero(bruto.concluidas) ?? 0,
    arquivadas: numero(bruto.arquivadas) ?? 0,
    taxaResolucao: numero(bruto.taxaResolucao) ?? 0,
    tempoMedioRespostaDias: numero(bruto.tempoMedioRespostaDias) ?? 0,
    requeremAtencao,
  }
}

function normalizarEtapa(raw: unknown): EtapaPainel | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  const etapa = texto(item.etapa)
  if (!etapa) return null
  const anexos = Array.isArray(item.anexos)
    ? item.anexos.map(normalizarArquivo).filter((arquivo): arquivo is ArquivoPainel => arquivo != null)
    : []
  return {
    etapa,
    titulo: texto(item.titulo) ?? etapa,
    concluida: booleano(item.concluida),
    ocorridoEm: texto(item.ocorridoEm),
    mensagem: texto(item.mensagem),
    aceitaAnexo:
      typeof item.aceitaAnexo === 'boolean'
        ? item.aceitaAnexo
        : etapa === 'INVESTIGACAO' || etapa === 'DEVOLUTIVA' || etapa === 'CONCLUSAO',
    editavel: item.editavel !== false,
    anexos,
  }
}

export function normalizarDetalhe(payload: unknown): DenunciaDetalhe | null {
  const data = extrairData(payload as DenunciaDetalhe | { data: DenunciaDetalhe })
  const base = normalizarItemLista(data)
  if (!base) return null
  const bruto = data as unknown as Record<string, unknown>
  const evidencias = Array.isArray(bruto.evidencias)
    ? bruto.evidencias.map(normalizarArquivo).filter((arquivo): arquivo is ArquivoPainel => arquivo != null)
    : []
  const etapas = Array.isArray(bruto.etapas)
    ? bruto.etapas.map(normalizarEtapa).filter((etapa): etapa is EtapaPainel => etapa != null)
    : []
  return {
    ...base,
    modalidade: texto(bruto.modalidade),
    anonima: booleano(bruto.anonima) || texto(bruto.modalidade) === 'ANONIMA',
    denuncianteNome: texto(bruto.denuncianteNome),
    denuncianteEmail: texto(bruto.denuncianteEmail),
    dataOcorrencia: texto(bruto.dataOcorrencia),
    localOcorrencia: texto(bruto.localOcorrencia),
    frequencia: texto(bruto.frequencia),
    comunicacaoPrevia: texto(bruto.comunicacaoPrevia),
    pessoasEnvolvidas: texto(bruto.pessoasEnvolvidas),
    descricao: typeof bruto.descricao === 'string' ? bruto.descricao : null,
    evidencias,
    arquivadaEm: texto(bruto.arquivadaEm),
    arquivamentoJustificativa: texto(bruto.arquivamentoJustificativa),
    etapas,
  }
}

export function normalizarEquipe(payload: unknown): ResponsavelPainel[] {
  const data = extrairData(payload as ResponsavelPainel[] | { data: ResponsavelPainel[] })
  if (!Array.isArray(data)) return []
  return data
    .map(normalizarResponsavel)
    .filter((item): item is ResponsavelPainel => item != null)
}

export function normalizarRelatorio(payload: unknown): RelatorioDenuncias {
  const data = extrairData(payload as RelatorioDenuncias | { data: RelatorioDenuncias })
  const bruto = (data ?? {}) as Record<string, unknown>
  const periodo = (bruto.periodo ?? {}) as Record<string, unknown>
  const porCategoria = Array.isArray(bruto.porCategoria)
    ? bruto.porCategoria.flatMap((item) => {
        if (!item || typeof item !== 'object') return []
        const categoria = item as Record<string, unknown>
        const id = texto(categoria.id)
        const titulo = texto(categoria.titulo)
        if (!id || !titulo) return []
        return [{ id, titulo, total: numero(categoria.total) ?? 0 }]
      })
    : []
  return {
    emitidoEm: texto(bruto.emitidoEm),
    canalAtivoDesde: texto(bruto.canalAtivoDesde),
    tipo: texto(bruto.tipo) ?? 'MENSAL',
    periodo: { inicio: texto(periodo.inicio), fimExclusivo: texto(periodo.fimExclusivo) },
    total: numero(bruto.total) ?? 0,
    concluidas: numero(bruto.concluidas) ?? 0,
    taxaResolucao: numero(bruto.taxaResolucao) ?? 0,
    tempoMedioDias: numero(bruto.tempoMedioDias) ?? 0,
    porCategoria,
  }
}
