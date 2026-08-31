import { SENTIMENTO_GESTAO_EMOCIONAL_LABELS } from '@/app/components/questionario/tipoPerguntas/sentimentoHoje'
import type {
  DistribuicaoCategoria,
  FaixaExposicao,
  InsightsRiscosData,
} from '@/types/api/insights-riscos'

function opcaoVazia(descricao: string) {
  return { descricao, total: 0, percentual: 0, destaque: false }
}

function categoriaVazia(
  codigo: DistribuicaoCategoria['codigo'],
  nome: string,
  descricoes: string[],
): DistribuicaoCategoria {
  return {
    codigo,
    nome,
    opcoes: descricoes.map(opcaoVazia),
  }
}

/** Estrutura exibida quando não há questionário finalizado (404). */
export const DADOS_INSIGHTS_RISCOS_VAZIO: Pick<
  InsightsRiscosData,
  'diversidadeInclusao' | 'gestaoEmocional' | 'distribuicao'
> = {
  diversidadeInclusao: {
    genero: categoriaVazia('genero', 'Gênero', [
      'Feminino',
      'Masculino',
      'Não-binário / Outro',
    ]),
    raca: categoriaVazia('raca', 'Raça / Etnia', ['Branca', 'Preta', 'Parda / Indígena']),
    pcd: {
      percentualAtual: 0,
      cotaMinima: 0,
      percentualCumprimento: 0,
      vagasFalta: 0,
    },
  },
  gestaoEmocional: {
    pctCritico: 0,
    nCritico: 0,
    nivelAlerta: 'nenhum',
    distribuicao: [...SENTIMENTO_GESTAO_EMOCIONAL_LABELS]
      .reverse()
      .map((nivel) => ({ nivel, total: 0, percentual: 0 })),
  },
  distribuicao: {
    totalContribuicoes: 0,
    categorias: [
      categoriaVazia('genero', 'Gênero', ['Masculino', 'Feminino', 'Não binário', 'Outro']),
      categoriaVazia('orientacaoSexual', 'Orientação sexual', [
        'Heterossexual',
        'Gay / Lésbica',
        'Outro',
      ]),
      categoriaVazia('raca', 'Raça', ['Branca', 'Preta', 'Parda', 'Indígena', 'Outra']),
      categoriaVazia('deficiencia', 'Deficiência', ['Sim', 'Não']),
      categoriaVazia('faixaEtaria', 'Faixa etária', ['Até 21', '21 a 25', '26 a 39', '40+']),
      categoriaVazia('escolaridade', 'Nível de escolaridade', [
        'Básico',
        'Médio',
        'Superior',
        'Pós',
        'Mestrado ou acima',
      ]),
      categoriaVazia('deslocamento', 'Tempo em deslocamento por dia', [
        'Menos de 1h',
        'Entre 1h e 2h',
        'Mais de 2h',
      ]),
      categoriaVazia('dependentes', 'Descendentes', ['Sim', 'Não']),
      categoriaVazia('faixaSalarial', 'Faixa salarial bruta', [
        'Até R$3 mil',
        'Entre R$3 mil a R$5 mil',
        'Entre R$6 mil a R$10 mil',
        'Entre R$11 mil a R$15 mil',
        'Acima de R$16 mil',
      ]),
      categoriaVazia('tipoContrato', 'Tipo de contrato', ['CLT', 'PJ']),
    ],
  },
}

export const BENCHMARK_GENERO =
  'Média nacional Brasil (IBGE 2024): 44% feminino · 56% masculino'

export const BENCHMARK_RACA =
  'Média Nacional Brasil (IBGE 2024): 43% branca · 10% preta · 47% parda/indígena/outra'

export const BENCHMARK_PCD =
  'Média nacional Brasil (RAIS 2024): ~1% PCDs declarados · cota legal mínima: 2%'

export function corExposicao(faixa: FaixaExposicao): string {
  if (faixa === 'baixa') return '#21798F'
  if (faixa === 'moderada') return '#EA580C'
  if (faixa === 'critica') return '#E21571'
  return '#666666'
}
