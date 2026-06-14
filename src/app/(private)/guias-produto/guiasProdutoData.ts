export type GuiaProduto = {
  id: string
  categoria: string
  pdfUrl: string
  nomeArquivo: string
}

export const GUIAS_PRODUTO: GuiaProduto[] = [
  {
    id: 'questionarios',
    categoria: 'Questionários',
    pdfUrl: '/guias/questionarios.pdf',
    nomeArquivo: 'Guia de produto - Questionários.pdf',
  },
  {
    id: 'relatorios',
    categoria: 'Relatórios',
    pdfUrl: '/guias/relatorios.pdf',
    nomeArquivo: 'Guia de produto - Relatórios.pdf',
  },
  {
    id: 'laudo-e-insights',
    categoria: 'Laudos e Insights',
    pdfUrl: '/guias/laudo-e-insights.pdf',
    nomeArquivo: 'Guia de produto - Laudo e Insights.pdf',
  },
  {
    id: 'planos-de-acao',
    categoria: 'Planos de ação',
    pdfUrl: '/guias/planos-de-acao.pdf',
    nomeArquivo: 'Guia de produto - Planos de ação.pdf',
  },
]
