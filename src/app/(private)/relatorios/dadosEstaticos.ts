import type { RelatorioComplianceData } from '@/types/api/relatorio-compliance'
import type { RelatorioComplianceTipo } from './constants'

/**
 * Conteúdo mock dos relatórios narrativos (igual aos mocks de produto).
 * Trocar por GET /api/relatorio-compliance/{tipo} quando a API estiver pronta.
 * Use **texto** para negrito na renderização.
 */
export const RELATORIOS_COMPLIANCE_ESTATICOS: Record<
  RelatorioComplianceTipo,
  RelatorioComplianceData
> = {
  'exposicao-financeira': {
    secoes: [
      {
        titulo: 'O cenário atual',
        itens: [
          '**A empresa está exposta a R$ 27M/ano em riscos evitáveis** — R$ 9,1M em multas NR-1 e R$ 17,9M em impacto trabalhista. O Laudo NR-1 já foi emitido e a comunicação aos colaboradores está feita, mas ainda não há Planos de Ação ativos, o que significa que toda a exposição continua em aberto: R$ 27M residuais sem proteção.',
        ],
      },
      {
        titulo: 'Onde o risco é mais urgente',
        itens: [
          '**Dos R$ 27M, R$ 2,53M têm correlação direta com dimensões críticas já identificadas no Laudo** — o que significa que há um ponto de entrada claro para reduzir exposição rapidamente. A dimensão de maior risco é Significado do Trabalho, classificada como Elevada.',
        ],
      },
      {
        titulo: 'Como o valor se distribui',
        intro: 'Os cinco vetores que compõem a exposição total, do maior para o menor impacto:',
        itens: [
          '**Turnover** — R$ 7,92M/ano (440 desligamentos estimados, R$ 18.000/desligamento)',
          '**Multas NR-1** — R$ 9,1M/ano (2.000 colaboradores expostos)',
          '**Litígios Trabalhistas** — R$ 7M/ano (~200 reclamações/ano, R$ 35.000/litígio)',
          '**Absenteísmo** — R$ 2,08M/ano (8.000 dias perdidos/ano)',
          '**Afastamentos INSS** — R$ 900K/ano (~200 afastamentos/ano)',
        ],
      },
    ],
    rodape:
      'Estimativas baseadas no perfil setorial: Educação · CNAE 85.11-2 · Grau de Risco 2 · 2.000 colaboradores.',
  },

  'transparencia-salarial': {
    secoes: [
      {
        titulo: 'O cenário atual',
        itens: [
          'A empresa está no ciclo do Relatório Semestral de Equidade (2º Semestre 2026) e completou duas das três etapas obrigatórias — o questionário foi preenchido e o PDF gerado pelo MTE já foi baixado. **O que ainda falta**, com prazo até 30 de setembro, é publicar o relatório nos canais da empresa. Sem isso, o ciclo permanece pendente e a conformidade com a Lei 14.611/2023 fica em aberto.',
        ],
      },
      {
        titulo: 'Onde a atenção é mais urgente',
        itens: [
          '**O dado mais crítico é a representatividade feminina na liderança:** apenas 8.7% dos cargos de gestão e diretoria são ocupados por mulheres — muito abaixo da meta recomendada de 40%. No gap salarial por raça, a diferença é de 27.3% (não-brancos ganham menos que brancos). Ambos os indicadores precisam constar no relatório a ser publicado e tendem a gerar questionamentos internos.',
        ],
      },
      {
        titulo: 'Como os indicadores se distribuem',
        itens: [
          '**Gap Salarial — Gênero:** 9.4% (mulheres ganham menos que homens) — média nacional é de +20%',
          '**Mulheres em Liderança:** 8.7% nos cargos de gestão e diretoria — meta recomendada ≥40%',
          '**Gap Salarial — Raça:** 27.3% (não-brancos vs. brancos) — média nacional é de +25%',
          '**Histórico:** os dois últimos ciclos (Mar 2026 e Set 2026) estão pendentes de publicação',
        ],
      },
    ],
  },

  'documentos-trabalhistas': {
    secoes: [
      {
        titulo: 'O cenário atual',
        itens: [
          '**A empresa tem 7 dos 13 documentos legais obrigatórios em ordem — uma cobertura de 54%.** Os documentos base já estão garantidos: Laudo NR-1/PGR, PCMSO, CIPA, Registro de Treinamentos e Procedimento de CAT estão protegidos. O problema está nos 6 que faltam, todos classificados como prioridade alta — e a empresa está abaixo do limiar de 60% que triplica a probabilidade de processos trabalhistas.',
        ],
      },
      {
        titulo: 'Onde a atenção é mais urgente',
        itens: [
          'Toda a categoria de Prevenção de Assédio e Saúde Mental está descoberta — Política de Prevenção ao Assédio, Canal de Denúncias e Programa de Saúde Mental são exigidos por lei (Lei 14.457/2022 e NR-1 com CID-11) e nenhum está em vigor. Além disso, os ASOs dos colaboradores estão desatualizados e o Relatório de Transparência Salarial — obrigatório por lei semestral — ainda não foi elaborado.',
        ],
      },
      {
        titulo: 'Como a cobertura se distribui',
        itens: [
          '**Saúde e Segurança Ocupacional** — 3 de 4 protegidos. Em aberto: ASOs Atualizados (Prioridade Alta)',
          '**Conformidade e Regulatória** — 2 de 4 protegidos. Em aberto: Relatório de Transparência Salarial (Prioridade Alta) e Regulamento Interno / Código de Conduta (Prioridade Média)',
          '**Prevenção de Assédio e Saúde Mental** — 0 de 3 protegidos. Todos de Prioridade Alta',
        ],
      },
    ],
  },

  'insights-riscos': {
    secoes: [
      {
        titulo: 'O cenário atual',
        itens: [
          'O score de risco consolidado da empresa está em 62/100, o que coloca a exposição no nível moderado — mas com um agravante importante: há três alertas em nível crítico ativos simultaneamente. Ao todo, são 8 dimensões em observação (3 críticas, 5 elevadas), e o próprio sistema já destaca o ponto mais sensível: a taxa de PJ está muito acima do limiar legal, com raça como o indicador de maior desvio relativo.',
        ],
      },
      {
        titulo: 'Onde a atenção é mais urgente',
        intro:
          'Os três alertas críticos concentram o maior risco regulatório e financeiro do momento e pedem resposta estruturada, não apenas monitoramento:',
        itens: [
          'O primeiro e mais grave é a pejorização. Com 50% da força de trabalho contratada como PJ — contra um limiar de 30% estabelecido pela jurisprudência do TST — a empresa expõe aproximadamente 1.000 colaboradores a um passivo estimado entre R$ 60k e R$ 180k por pessoa. É o tipo de risco que, sem um plano de adequação documentado, pode se tornar uma autuação em cadeia.',
          'Na sequência, o risco psicossocial por deslocamento (NR-1): metade da população leva mais de 2 horas por dia em trânsito, acima do limiar regulatório de 40%. O custo aqui não é só financeiro — absenteísmo e burnout já são reconhecidos pela NR-1 como fatores de risco psicossocial, e a ausência de medidas documentadas fragiliza a empresa em caso de fiscalização ou litígio.',
          'O terceiro alerta é gestão emocional: 50% dos colaboradores reporta estado emocional muito negativo, num indicador cujo limite aceitável é 20%. Esse nível de desgaste tem correlação direta com afastamentos e processos trabalhistas — e tende a piorar se os dois alertas anteriores não forem endereçados.',
        ],
      },
      {
        titulo: 'Como distribui o restante dos riscos',
        intro:
          'Entre os cinco riscos elevados, dois reforçam os alertas críticos (deslocamento e tipo de contrato) e três apontam para dimensões que merecem atenção contínua:',
        itens: [
          'concentração de faixa salarial (potencial litígios por equiparação), perfil de dependentes (maior propensão a afastamentos por saúde familiar), e composição racial — 100% branca contra uma média nacional de 43%, o que expõe a empresa a questionamentos sobre discriminação e gap salarial em eventuais auditorias ou processos. No lado positivo, a cota PCD está integralmente cumprida e a distribuição de gênero está em 50/50 — acima da média nacional — dois pontos que merecem ser comunicados proativamente como diferencial da empresa.',
        ],
      },
    ],
  },
}
