import {
  RELATORIOS_COMPLIANCE,
  type RelatorioComplianceTipo,
} from '@/app/(private)/relatorios/constants'
import {
  HREF_DOCUMENTOS_TRABALHISTAS,
  HREF_INSIGHTS_RISCOS,
  HREF_VISAO_GERAL,
} from '@/app/(private)/compliance/constants'

export type ResumoGeralModalId =
  | 'exposicao'
  | 'nr1'
  | 'documentos'
  | 'insights'
  | 'denuncias'
  | 'relatorios'

/** Fundo dos cards no empty state (sem questionário). Exposição e Relatórios não usam. */
export const RESUMO_CARD_EMPTY_BG = '#EBEBEB'

/** Trilha da barra no empty state (branco sobre o card #EBEBEB). */
export const RESUMO_BARRA_EMPTY_TRACK = '#FFFFFF'

/** Trilha da barra em cards brancos. */
export const RESUMO_BARRA_TRACK = '#E5E7EB'

export type ResumoGeralModalConteudo = {
  id: ResumoGeralModalId
  titulo: string
  sobre: string[]
  itensModulo?: string[]
  hrefPagina?: string
  labelAcao?: string
}

export const RESUMO_GERAL_MODAIS: Record<
  Exclude<ResumoGeralModalId, 'relatorios'>,
  ResumoGeralModalConteudo
> = {
  exposicao: {
    id: 'exposicao',
    titulo: 'Exposição estimada',
    sobre: [
      'Quanto os riscos trabalhistas evitáveis ainda podem estar custando à margem da sua empresa por ano.',
    ],
    itensModulo: ['Autuações', 'Impacto trabalhista', 'Já protegido pela Sentia'],
    hrefPagina: HREF_VISAO_GERAL,
    labelAcao: 'Ver exposição completa',
  },
  nr1: {
    id: 'nr1',
    titulo: 'Adequação à NR1',
    sobre: [
      'Quanto sua empresa já está adequada e protegida das exigências da nova NR-1 através do mapeamento e gerenciamento de riscos psicossociais dos colaboradores.',
      'A não adequação implica sérios riscos de autuação e exposição a passivos trabalhistas, ações regressivas do INSS e prejuízos operacionais.',
    ],
    itensModulo: ['Laudos NR-1', 'Planos de Ação', 'Comunicação a colaboradores'],
  },
  documentos: {
    id: 'documentos',
    titulo: 'Documentos Trabalhistas',
    sobre: [
      'Lista dos documentos legais que protegem sua empresa de autuações, litígios e passivos trabalhistas.',
      'Empresas com cobertura abaixo de 60% têm 3X mais chance de Processos Trabalhistas.',
    ],
    itensModulo: [
      'Saúde e Segurança Ocupacional',
      'Conformidade e Regulatória',
      'Prevenção de Assédio e Saúde Mental',
    ],
    hrefPagina: HREF_DOCUMENTOS_TRABALHISTAS,
    labelAcao: 'Ir para página',
  },
  insights: {
    id: 'insights',
    titulo: 'Insights e Riscos',
    sobre: [
      'Análise do nível de risco trabalhista e regulatórios da sua empresa através dos dados coletados nas pesquisas com colaboradores.',
      'Quanto maior o Score, maior o risco.',
    ],
    itensModulo: [
      'Score de Risco',
      'Alertas regulatórios',
      'Riscos elevados',
      'Diversidade & Inclusão',
      'Gestão emocional',
      'Distribuição',
    ],
    hrefPagina: HREF_INSIGHTS_RISCOS,
    labelAcao: 'Ir para página',
  },
  denuncias: {
    id: 'denuncias',
    titulo: 'Denúncias',
    sobre: [
      'Acompanhe as denúncias recebidas pelo canal e responda dentro do prazo.',
      'O canal é obrigatório pela Lei 14.457/2022.',
    ],
    itensModulo: [
      'Em análise',
      'Respondidas',
      'Sem resposta',
      'Tempo médio de resposta',
    ],
    hrefPagina: '/denuncias',
    labelAcao: 'Ver denúncias',
  },
}

export const RELATORIOS_MODAL_OPCOES: {
  tipo: RelatorioComplianceTipo
  label: string
  href: string
  /** Sem questionário NR1, a opção fica desabilitada no empty state. */
  requerQuestionarioNr1?: boolean
}[] = [
  {
    tipo: 'insights-riscos',
    label: RELATORIOS_COMPLIANCE['insights-riscos'].nomeTitulo,
    href: RELATORIOS_COMPLIANCE['insights-riscos'].href,
    requerQuestionarioNr1: true,
  },
  {
    tipo: 'exposicao-financeira',
    label: RELATORIOS_COMPLIANCE['exposicao-financeira'].nomeTitulo,
    href: RELATORIOS_COMPLIANCE['exposicao-financeira'].href,
  },
  {
    tipo: 'transparencia-salarial',
    label: 'Transparência Salarial',
    href: RELATORIOS_COMPLIANCE['transparencia-salarial'].href,
    requerQuestionarioNr1: true,
  },
  {
    tipo: 'documentos-trabalhistas',
    label: RELATORIOS_COMPLIANCE['documentos-trabalhistas'].nomeTitulo,
    href: RELATORIOS_COMPLIANCE['documentos-trabalhistas'].href,
    requerQuestionarioNr1: true,
  },
]

export const RELATORIOS_MODAL_SOBRE =
  'Gere relatórios atualizados em PDF com os dados mais recentes da sua empresa para compartilhar com a liderança ou apresentar em uma fiscalização.'
