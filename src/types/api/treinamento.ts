export type StatusProgressoTreinamento = 'NAO_INICIADO' | 'EM_CURSO' | 'CONCLUIDO'

export type TreinamentoProgresso = {
  status: StatusProgressoTreinamento
  percentual: number
  ultimoAcessoEm: string | null
  iniciadoEm: string | null
  concluidoEm: string | null
  ultimoSubmoduloId?: string | null
}

export type TreinamentoGerente = {
  nome: string
}

export type TreinamentoVisaoGeralLinha = {
  id: string
  titulo: string
  descricao: string
  duracaoMinutos: number
  ordem: number
  status: StatusProgressoTreinamento
  ultimoAcessoEm: string | null
  gerentes: TreinamentoGerente[]
  gerentesTotal: number
  certificados: {
    concluidos: number
    total: number
  }
}

export type TreinamentoVisaoGeral = {
  treinamentosAtivos: number
  gerentesCapacitados: number
  certificadosEmitidos: number
  totalUsuariosComAcesso: number
  tabela: TreinamentoVisaoGeralLinha[]
}

export type TreinamentoListItem = {
  id: string
  titulo: string
  descricao: string
  publicoAlvo: string
  duracaoMinutos: number
  aprendizados: string[]
  habilidades: string[]
  textoSupervisao: string
  ordem: number
  totalSubmodulos: number
  progresso: TreinamentoProgresso
}

export type TreinamentoSubmoduloResumo = {
  id: string
  titulo: string
  ordem: number
}

export type TreinamentoDetalhe = TreinamentoListItem & {
  submodulos: TreinamentoSubmoduloResumo[]
  progresso: TreinamentoProgresso
}

export type TreinamentoSubmoduloConteudo = {
  id: string
  titulo: string
  ordem: number
  pdfNomeArquivo: string | null
  pdfContentType: string | null
  pdfTamanhoBytes: number | null
  signedUrl: string | null
  concluido: boolean
  concluidoEm: string | null
  ultimoAcessoEm: string | null
}

export type TreinamentoConteudo = {
  id: string
  titulo: string
  submodulos: TreinamentoSubmoduloConteudo[]
  concluidos: number
  total: number
  percentual: number
  ultimoSubmoduloId: string | null
  status: StatusProgressoTreinamento
}

export type TreinamentoProgressoPatchResult = {
  submoduloId: string
  concluido: boolean
  progresso: {
    status: StatusProgressoTreinamento
    percentual: number
    ultimoSubmoduloId: string | null
    concluidoEm: string | null
  }
  concluidos: number
  total: number
}

export type TreinamentoCertificado = {
  codigoValidacao: string
  emitidoEm: string
  treinamento: {
    titulo: string
    descricao: string
    duracaoMinutos: number
  }
  participante: {
    nome: string
    email: string
  }
  organizacao: {
    nome: string
  }
}

export type ApiSuccess<T> = {
  success: true
  data: T
}
