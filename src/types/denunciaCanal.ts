export type ApiEnvelope<T> = {
  success: true
  data: T
}

export type DenunciaCanal = {
  tipo: 'empresa' | 'centro_custo'
  id: string
  nome: string
  slug: string
}

export type DenunciaCategoria = {
  id: string
  titulo: string
  descricao: string
  ordem: number
}

export type DenunciaFrequencia = 'UMA_VEZ' | 'COM_FREQUENCIA' | 'NO_PASSADO' | 'EM_ANDAMENTO'

export type DenunciaComunicacaoPrevia =
  | 'NAO_COMUNIQUEI'
  | 'GESTOR_DIRETO'
  | 'RH'
  | 'OUTRO_COLEGA'
  | 'TENTEI_SEM_RESPOSTA'

export type DenunciaCriada = {
  protocolo: string
  prazoResposta: string
  status: string
}

export type DenunciaHistoricoItem = {
  status: string
  ocorridoEm: string
}

export type DenunciaAcompanhamento = {
  protocolo: string
  categoria: { id: string; titulo: string }
  anonima: boolean
  enviadoEm: string
  prazoResposta: string
  status: string
  historico: DenunciaHistoricoItem[]
}

export type DenunciaForm = {
  categoriaId: string
  anonima: boolean | null
  nome: string
  email: string
  descricao: string
  dataOcorrencia: string
  frequencia: DenunciaFrequencia | ''
  local: string
  pessoas: string
  comunicacao: DenunciaComunicacaoPrevia | ''
  arquivos: File[]
}

export const FORM_DENUNCIA_VAZIO: DenunciaForm = {
  categoriaId: '',
  anonima: null,
  nome: '',
  email: '',
  descricao: '',
  dataOcorrencia: '',
  frequencia: '',
  local: '',
  pessoas: '',
  comunicacao: '',
  arquivos: [],
}
