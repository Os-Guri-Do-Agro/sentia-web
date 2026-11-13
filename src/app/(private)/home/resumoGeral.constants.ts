import {
  RELATORIOS_COMPLIANCE,
  type RelatorioComplianceTipo,
} from '@/app/(private)/relatorios/constants'
import {
  HREF_DOCUMENTOS_TRABALHISTAS,
  HREF_INSIGHTS_RISCOS,
} from '@/app/(private)/compliance/constants'

export type ResumoGeralModalId = 'nr1' | 'documentos' | 'insights' | 'relatorios'

export const RESUMO_CARD_CORES = {
  nr1Bg: '#FEE8EF',
  documentosBg: '#E9E0FC',
  insightsBg: '#DDF1FD',
  /** Fundo dos cards no empty state (sem questionário). */
  emptyBg: '#EBEBEB',
} as const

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
}

export const RELATORIOS_MODAL_OPCOES: {
  tipo: RelatorioComplianceTipo
  label: string
  href: string
}[] = [
  {
    tipo: 'insights-riscos',
    label: RELATORIOS_COMPLIANCE['insights-riscos'].nomeTitulo,
    href: RELATORIOS_COMPLIANCE['insights-riscos'].href,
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
  },
  {
    tipo: 'documentos-trabalhistas',
    label: RELATORIOS_COMPLIANCE['documentos-trabalhistas'].nomeTitulo,
    href: RELATORIOS_COMPLIANCE['documentos-trabalhistas'].href,
  },
]

export const RELATORIOS_MODAL_SOBRE =
  'Gere relatórios atualizados em PDF com os dados mais recentes da sua empresa para compartilhar com a liderança ou apresentar em uma fiscalização.'
