export type StatusExibicao =
  | 'NAO_INICIADA'
  | 'EM_INVESTIGACAO'
  | 'PRAZO_CRITICO'
  | 'CONCLUIDA'
  | 'ARQUIVADA'

export type SituacaoDenuncia = 'RECEBIDA' | 'INVESTIGACAO' | 'CONCLUIDA' | 'ARQUIVADA'

export type EtapaPainelId =
  | 'RECEBIDA'
  | 'RESPONSAVEL'
  | 'TRIAGEM'
  | 'INVESTIGACAO'
  | 'DEVOLUTIVA'
  | 'CONCLUSAO'

export type EtapaEditavelId = Exclude<EtapaPainelId, 'RECEBIDA' | 'RESPONSAVEL'>

export type ArquivoPainel = {
  id: string
  nomeArquivo: string
  contentType: string | null
  tamanhoBytes: number | null
}

export type ResponsavelPainel = {
  id: string
  nome: string
  iniciais: string
  email: string | null
  cargo: string | null
}

export type DenunciaListaItem = {
  id: string
  protocolo: string
  categoria: { id: string; titulo: string } | null
  recebidaEm: string | null
  responsavel: ResponsavelPainel | null
  situacao: SituacaoDenuncia | string
  statusExibicao: StatusExibicao | string
  diasRestantes: number | null
  prazoRotulo: string | null
}

export type ListaDenuncias = {
  itens: DenunciaListaItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type VisaoGeralDenuncias = {
  total: number
  naoIniciadas: number
  emInvestigacao: number
  prazoCritico: number
  concluidas: number
  arquivadas: number
  taxaResolucao: number
  tempoMedioRespostaDias: number
  requeremAtencao: DenunciaListaItem[]
}

/** Card Denúncias do Resumo Geral (home). */
export type DenunciaCardHome = {
  naoResolvidas: number
  tempoMedioRespostaDias: number
}

export type EtapaPainel = {
  etapa: EtapaPainelId | string
  titulo: string
  concluida: boolean
  ocorridoEm: string | null
  mensagem: string | null
  aceitaAnexo: boolean
  editavel: boolean
  anexos: ArquivoPainel[]
}

export type DenunciaDetalhe = DenunciaListaItem & {
  modalidade: string | null
  anonima: boolean
  denuncianteNome: string | null
  denuncianteEmail: string | null
  dataOcorrencia: string | null
  localOcorrencia: string | null
  frequencia: string | null
  comunicacaoPrevia: string | null
  pessoasEnvolvidas: string | null
  descricao: string | null
  evidencias: ArquivoPainel[]
  arquivadaEm: string | null
  arquivamentoJustificativa: string | null
  etapas: EtapaPainel[]
}

export type RelatorioDenuncias = {
  emitidoEm: string | null
  canalAtivoDesde: string | null
  tipo: 'MENSAL' | 'CUSTOMIZADO' | string
  periodo: { inicio: string | null; fimExclusivo: string | null }
  total: number
  concluidas: number
  taxaResolucao: number
  tempoMedioDias: number
  porCategoria: { id: string; titulo: string; total: number }[]
}

export type UrlArquivoPainel = {
  url: string
  expiraEmSegundos: number
}
