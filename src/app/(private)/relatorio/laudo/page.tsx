'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Download, HelpCircle, Loader2, Pencil } from 'lucide-react'
import { colors } from '@/app/colors'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import { toast } from '@heroui/react'
import { extrairMensagemErro } from '@/app/service/error'

function riscoStyle(risco?: string) {
  const key = (risco ?? '').toLowerCase()
  if (key.includes('baixo') || key.includes('baixa')) return 'bg-emerald-100 text-emerald-700'
  if (key.includes('moderado') || key.includes('moderada') || key.includes('média') || key.includes('media') || key.includes('medio') || key.includes('médio')) return 'bg-amber-100 text-amber-700'
  if (key.includes('grave')) return 'bg-orange-100 text-orange-700'
  if (key.includes('cr')) return 'bg-rose-100 text-rose-700'
  if (key.includes('alto') || key.includes('alta') || key.includes('elevado')) return 'bg-rose-100 text-rose-700'
  return 'bg-gray-100 text-gray-700'
}

function MiniField({
  label,
  value,
  valueClassName = 'text-sm',
}: {
  label: string
  value: string
  valueClassName?: string
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium tracking-wide" style={{ color: colors.grayText }}>
        {label}
      </p>
      <p
        className={`mt-0.5 whitespace-nowrap font-bold ${valueClassName}`}
        style={{ color: colors.black }}
        title={value}
      >
        {value}
      </p>
    </div>
  )
}

const MOCK = {
  tituloRelatorio: 'Avaliação de Riscos Psicossociais Relacionados ao Trabalho',
  laudoTipo: 'Laudo técnico',
  metaCodigo: 'LT-NR1-2026',
  metaEmissao: `Emissão: ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}`,
  metaReferencia: 'PGR-NR1 / Portaria MTE 1.419/2024',
  empresaResumo: { nomeFantasia: 'Wrks.co', razaoSocial: 'Works SA' },
  empresa: {
    cnpj: '12.345.678/0001-00',
    razaoSocial: 'Works SA',
    nomeFantasia: 'Wrks.co',
    cep: '05424-150, SP',
    cnaePrincipal: '6202-3/00',
    grauRisco: 'Grau 2',
    totalColaboradores: '347',
    representanteLegal: 'Clovis Silva Junior',
  },
  operacao: {
    responsavelInterno: { nome: 'Kleiton Pontes', email: 'kleiton.pontes@wrks.com' },
    aberturaColeta: '05/01/2026',
    encerramentoColeta: '19/01/2026',
    duracao: '15 dias corridos',
    anonimizacao: 'Respostas individuais inacessíveis',
  },
  envios: {
    colaboradoresConvidados: 347,
    respondentes: 288,
    naoRespondentes: 59,
    taxaResposta: '83%',
  },
  notaCabecalhoTitulo: 'Nota sobre grupos com menos de 5 respondentes:',
  notaCabecalho:
    'Os dados do Grupo Homogêneo de Exposição (GHE) que contenham 5 ou menos pessoas são agregados em outros GHEs para fins de análise, conforme critério de confidencialidade estatística do COPSOQ.',
  ghes: [
    { codigo: 'GHE-01', departamento: 'Vendas', respondentes: 121, score: '3,44', risco: 'BAIXO' },
    { codigo: 'GHE-02', departamento: 'Área Administrativa', respondentes: 54, score: '3,44', risco: 'MODERADO' },
    { codigo: 'GHE-03', departamento: 'Atendimento e CX', respondentes: 43, score: '3,44', risco: 'BAIXO' },
    { codigo: 'GHE-04', departamento: 'Engenharia', respondentes: 38, score: '3,44', risco: 'CRÍTICO' },
    { codigo: 'GHE-05', departamento: 'Marketing+Jurídico', respondentes: 32, score: '3,44', risco: 'CRÍTICO' },
  ],
  gheTotal: { departamento: 'TOTAL', respondentes: 288, score: '3,44', risco: 'GRAVE' },
  notaTabelaGhe: '*Apenas constam os departamentos que tiveram respostas aos questionários enviados 🙋‍♀️',
  notaTabelaDimensao:
    '*Representação é a porcentagem de Colaboradores com respostas em zona de Risco (grave/crítico) para a Dimensão apontada.',
  resumoGheTitulo: 'RESUMO:',
  resumoGhe: [
    'A análise dos dados revela que o nível geral de risco é de 2,30, enquadrando-se como um risco moderado, entretanto, os setores mais críticos, demandando as melhorias e atenção mais urgente são: Posto de enfermagem e Sala de vacina, ambos com risco grave, com scores de 3,33 e 3,00, respectivamente.',
    'Estes resultados indicam a necessidade de ações direcionadas para mitigar os riscos identificados nesses departamentos, visando garantir a segurança e o bem-estar dos colaboradores. Recomenda-se uma avaliação mais aprofundada das condições de trabalho nos setores críticos, a implementação de medidas preventivas e o acompanhamento contínuo dos indicadores para assegurar a efetividade das ações implementadas. ',
    'A Área Administrativa, com risco moderado, também merece atenção, com score de 2,11, recomendando-se a manutenção de práticas que minimizem riscos e a avaliação de possíveis melhorias. O setor de Acolhimento com um score de 1,00 e o de Atendimento e Procedimentos com um score de 2,56, apresentam baixo risco.',
  ],
  dimensoes: [
    {
      dimensao: 'Exigências quantitativas',
      detalhe: 'Volume de trabalho, tarefas e tomada de decisões',
      participacao: '64%',
      score: '1,00',
      risco: 'GRAVE',
      probabilidade: 'MÉDIA',
    },
    {
      dimensao: 'Organização e conteúdo do trabalho',
      detalhe: 'Responsabilidades e perspectivas no trabalho',
      participacao: '71%',
      score: '2,10',
      risco: 'CRÍTICO',
      probabilidade: 'ALTA',
    },
    {
      dimensao: 'Relação com sua chefia direta',
      detalhe: 'Oportunidades de desenvolvimento e planejamento',
      participacao: '58%',
      score: '2,44',
      risco: 'GRAVE',
      probabilidade: 'MÉDIA',
    },
    {
      dimensao: 'Significado do Trabalho',
      detalhe: 'Sentimento pessoal em relação ao impacto das atividades',
      participacao: '42%',
      score: '1,99',
      risco: 'MODERADO',
      probabilidade: 'MÉDIA',
    },
    {
      dimensao: 'Equilíbrio Trabalho Vida privada',
      detalhe: 'Balanço entre trabalho e vida privada',
      participacao: '47%',
      score: '4,00',
      risco: 'MODERADO',
      probabilidade: 'BAIXA',
    },
    {
      dimensao: 'Comportamentos Ofensivos',
      detalhe: 'Provocações e assédio no local de trabalho',
      participacao: '22%',
      score: '4,44',
      risco: 'GRAVE',
      probabilidade: 'MÉDIA',
    },
  ],
  resumoDimensoes: [
    'A análise dos dados revela um nível geral de risco moderado no ambiente de trabalho. No entanto, identificam-se áreas críticas que demandam atenção imediata: Saúde Geral (5,00 - Crítico) e Comportamentos Ofensivos (4,78 - Crítico) indicam potenciais impactos significativos no bem-estar dos colaboradores.',
    'Adicionalmente, as dimensões Organização e Conteúdo do Trabalho (3,44 - Grave) e Relação com sua Chefia Direta (3,44 - Grave) sinalizam áreas de oportunidade para aprimoramento das condições de trabalho e do clima organizacional.',
    'Recomenda-se a implementação de ações corretivas focadas nessas dimensões para mitigar os riscos identificados e promover um ambiente de trabalho mais seguro e saudável.',
  ],
  acoesRecomendadas: [
    'Implementar Canal de Denúncias Confidencial: Criar via segura e anônima para reportar comportamentos ofensivos e assédio, com garantia de confidencialidade, promovendo transparência.',
    'Capacitar Lideranças em Habilidades Socioemocionais: Desenvolver treinamentos em comunicação não-violenta, inteligência emocional, gestão de conflitos, incentivando um ambiente colaborativo.',
    'Avaliar e Monitorar a Saúde Mental: Aplicar questionários e oferecer apoio psicológico individualizado, promovendo ações de conscientização e reduzindo o estigma.',
    'Aprimorar a Organização do Trabalho: Analisar processos, redistribuir tarefas, definir metas realistas, promover autonomia e participação dos colaboradores.',
    'Desenvolver Programas de Qualidade de Vida: Incentivar atividades físicas, equilíbrio entre vida pessoal e profissional, gestão do tempo e redução do estresse.',
  ],
  inventario: [
    {
      dimensao: 'Ritmo de trabalho excessivo',
      ghes: 'GHE-01, GHE-02, GHE-03',
      probabilidade: 'MÉDIA',
      severidade: 'MÉDIA',
      riscoComposto: 'MODERADO',
    },
    {
      dimensao: 'Conflito trabalho-família',
      ghes: 'GHE-01, GHE-05',
      probabilidade: 'MÉDIA',
      severidade: 'ALTA',
      riscoComposto: 'ELEVADO',
    },
    {
      dimensao: 'Assédio verbal',
      ghes: 'Todos os GHEs',
      probabilidade: 'ALTA',
      severidade: 'ALTA',
      riscoComposto: 'CRÍTICO',
    },
  ],
  prioridadeMaxima: {
    titulo: 'PRIORIDADE MÁXIMA:',
    paragrafo1:
      'Atenção, o Risco de Assédio verbal atingiu o nível crítico (Alta probabilidade X Alta severidade), ações corretivas imediatas para eliminar ou reduzir o risco devem ser implementadas como; A) incluir o Risco Crítico no Plano de Ação do PGR definindo cronograma, formas de acompanhamento e responsáveis pela execução, e B) informar imediatamente os colaboradores sobre o risco, as medidas de prevenção adotadas e os procedimentos de emergência.',
  },
  metodologia: { instrumento: 'COPSOQ-BR', itens: '28' },
  notaLegal:
    'Este relatório constitui um insumo técnico para identificação de perigos e avaliação de fatores de risco psicossociais relacionados ao trabalho, a ser integrado no Programa de Gerenciamento de Riscos (PGR) da contratante, nos termos do subitem 1.5.7.3.1 da NR-01. A responsabilidade pelo PGR, plano de ação (1.5.5.2), complementação com avaliação ergonômica preliminar nos termos da NR-17 e  implementação das medidas de prevenção é da total responsabilidade da organização contratante.',
  assinaturas: {
    profissional: { nome: '—', registro: 'Profissional responsável pelo laudo' },
    empresa: { nome: '—', cargo: 'Representante legal da empresa' },
  },
} as const

export default function LaudoMockPage() {
  const router = useRouter()
  const relatorioPdfRef = useRef<HTMLDivElement>(null)
  const [gerandoPdf, setGerandoPdf] = useState(false)

  async function baixarPdf() {
    if (!relatorioPdfRef.current || gerandoPdf) return
    setGerandoPdf(true)
    try {
      await baixarElementoComoPdfA4(relatorioPdfRef.current, 'laudo-rp1-mock')
      toast.success('PDF baixado.')
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao gerar o PDF'))
    } finally {
      setGerandoPdf(false)
    }
  }

  return (
    <div className="w-full min-w-0 h-full overflow-auto p-4 sm:p-6" style={{ backgroundColor: colors.white }}>
      <div className="mx-auto w-full min-w-0 max-w-[1240px]">
        <div ref={relatorioPdfRef} className="min-w-0 space-y-4 pb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-[12px] font-medium" style={{ color: colors.grayText }}>
                Empresa
              </p>
              <div className="mt-1 flex min-w-0 items-center gap-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                  style={{ backgroundColor: colors.blue }}
                  aria-hidden
                >
                  {MOCK.empresaResumo.nomeFantasia.slice(0, 1).toUpperCase()}
                </div>
                <p className="truncate text-2xl font-bold leading-none sm:text-[28px]" style={{ color: colors.black }}>
                  {MOCK.empresaResumo.nomeFantasia}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-pdf-exclude
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-rose-100 text-rose-600 px-4 py-2 text-xs font-semibold uppercase tracking-wide hover:cursor-pointer"
              onClick={() => router.push('/relatorio/laudo/completar-dados')}
            >
              Dados incompletos, Completar agora 👋
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="space-y-2 px-4 pt-4 sm:px-5">
              <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
                {MOCK.laudoTipo}
              </p>
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
                <h2 className="min-w-0 text-2xl font-bold leading-tight text-slate-900 lg:flex-1 lg:text-[26px] xl:text-[28px]">
                  {MOCK.tituloRelatorio}
                </h2>
                <div
                  className="flex flex-wrap items-center gap-2 text-[11px] lg:shrink-0 lg:flex-nowrap lg:justify-end"
                  style={{ color: colors.grayText }}
                >
                  <span className="whitespace-nowrap rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                    {MOCK.metaCodigo}
                  </span>
                  <span className="whitespace-nowrap rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                    {MOCK.metaEmissao}
                  </span>
                  <span className="whitespace-nowrap rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                    {MOCK.metaReferencia}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-1 flex flex-wrap items-start gap-y-4 px-4 py-4 sm:px-5 *:pr-5 [&>*+*]:border-l [&>*+*]:border-slate-200 [&>*+*]:pl-5">
              <MiniField label="CNPJ" value={MOCK.empresa.cnpj} />
              <MiniField label="Razão Social" value={MOCK.empresa.razaoSocial} />
              <MiniField label="Nome fantasia" value={MOCK.empresa.nomeFantasia} />
              <MiniField label="CEP" value={MOCK.empresa.cep} />
              <MiniField label="CNAE principal" value={MOCK.empresa.cnaePrincipal} />
              <MiniField label="Grau de Risco" value={MOCK.empresa.grauRisco} />
              <MiniField label="# Total Colaboradores" value={MOCK.empresa.totalColaboradores} />
              <MiniField label="Representante Legal" value={MOCK.empresa.representanteLegal} />
            </div>
          </div>

          <div className="rounded-xl px-4 py-4 sm:px-5 sm:py-4" style={{ backgroundColor: '#EDF3FD' }}>
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,auto)_minmax(0,1.2fr)_auto] lg:items-center lg:gap-x-0 *:pr-4 sm:*:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-4 sm:[&>*+*]:pl-5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
                  Responsável interno
                </p>
                <div className="mt-1 flex min-w-0 items-center gap-2">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{ backgroundColor: colors.pinkLight, color: colors.pinkText }}
                    aria-hidden
                  >
                    {MOCK.operacao.responsavelInterno.nome.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold leading-tight" style={{ color: colors.black }}>
                      {MOCK.operacao.responsavelInterno.nome}
                    </p>
                    <p className="truncate text-[11px]" style={{ color: colors.grayText }}>
                      {MOCK.operacao.responsavelInterno.email}
                    </p>
                  </div>
                </div>
              </div>
              <MiniField label="Abertura coleta" value={MOCK.operacao.aberturaColeta} />
              <MiniField label="Encerramento coleta" value={MOCK.operacao.encerramentoColeta} />
              <MiniField label="Duração" value={MOCK.operacao.duracao} />
              <MiniField label="Anonimização dos dados" value={MOCK.operacao.anonimizacao} />
              <button
                type="button"
                data-pdf-exclude
                onClick={baixarPdf}
                disabled={gerandoPdf}
                className="inline-flex shrink-0 items-center gap-1.5 self-center justify-self-end text-sm font-semibold hover:underline disabled:pointer-events-none disabled:opacity-40"
                style={{ color: colors.blue }}
              >
                Baixar PDF
                {gerandoPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              </button>
            </div>

            <div className="my-4 border-t border-black" />

            <div className="grid grid-cols-2 gap-y-4 lg:grid-cols-[repeat(4,auto)_minmax(0,1fr)] lg:items-start lg:gap-x-0 *:pr-4 sm:*:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-4 sm:[&>*+*]:pl-5">
              <MiniField
                label="Colaboradores convidados"
                value={String(MOCK.envios.colaboradoresConvidados)}
                valueClassName="text-2xl sm:text-[22px] leading-none"
              />
              <MiniField
                label="Respondentes"
                value={String(MOCK.envios.respondentes)}
                valueClassName="text-2xl sm:text-[22px] leading-none"
              />
              <MiniField
                label="Não respondentes"
                value={String(MOCK.envios.naoRespondentes)}
                valueClassName="text-2xl sm:text-[22px] leading-none"
              />
              <MiniField
                label="Taxa de resposta"
                value={MOCK.envios.taxaResposta}
                valueClassName="text-2xl sm:text-[22px] leading-none"
              />
              <p className="col-span-2 text-xs leading-relaxed text-slate-700 lg:col-span-1">
                <span className="font-bold text-slate-900">{MOCK.notaCabecalhoTitulo}</span>{' '}
                {MOCK.notaCabecalho}
              </p>
            </div>
          </div>

          <section className="pt-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                Grupos homogêneos de exposição (GHEs) avaliados
              </h2>
              <p className="mt-1 text-xs text-slate-500">Resultados obtidos na segmentação por departamento</p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full max-sm:min-w-[520px] text-sm">
                  <thead>
                    <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
                      <th className="px-3 py-2 text-left font-medium">Departamento</th>
                      <th className="px-3 py-2 text-left font-medium">Respondentes</th>
                      <th className="px-3 py-2 text-left font-medium">Score</th>
                      <th className="w-20 px-3 py-2 text-left font-medium">Risco</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK.ghes.map((row) => (
                      <tr key={row.departamento} className="border-b border-[#CCCCCC] last:border-none">
                        <td className="min-w-0 max-w-[260px] wrap-break-word px-3 py-3 text-sm font-medium text-slate-900 sm:text-[15px]">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                              style={{ backgroundColor: '#EDF3FD', color: '#000000' }}
                            >
                              {row.codigo}
                            </span>
                            {row.departamento}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-sm text-black sm:text-[15px]">
                          {row.respondentes}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                          {row.score}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.risco)}`}
                          >
                            {row.risco}
                          </span>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t border-[#CCCCCC] bg-slate-50">
                      <td className="px-3 py-3 text-sm font-bold text-slate-900 sm:text-[15px]">
                        {MOCK.gheTotal.departamento}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                        {MOCK.gheTotal.respondentes}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                        {MOCK.gheTotal.score}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(MOCK.gheTotal.risco)}`}
                        >
                          {MOCK.gheTotal.risco}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-[11px] text-slate-500">{MOCK.notaTabelaGhe}</p>

              <div className="mt-4 rounded-lg bg-[#EDF3FD] p-4 sm:p-5">
                <p className="text-[19px] font-bold text-[#306ED0]">{MOCK.resumoGheTitulo}</p>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-700">
                  {MOCK.resumoGhe.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="pt-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Resultados por dimensão</h2>
              <p className="mt-1 text-xs text-slate-500">Resultados por dimensão na segmentação dos Colaboradores</p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full max-sm:min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
                      <th className="px-3 py-2 text-left font-medium">Dimensão</th>
                      <th className="px-3 py-2 text-left font-medium">Representação</th>
                      <th className="px-3 py-2 text-left font-medium">Score</th>
                      <th className="px-3 py-2 text-left font-medium">Risco</th>
                      <th className="w-20 px-3 py-2 text-left font-medium">Probabilidade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK.dimensoes.map((row) => (
                      <tr key={row.dimensao} className="border-b border-[#CCCCCC] last:border-none">
                        <td className="min-w-0 px-3 py-3">
                          <p className="wrap-break-word text-sm font-bold leading-tight text-slate-900 sm:text-[15px]">
                            {row.dimensao}
                          </p>
                          <p className="wrap-break-word text-[12px] text-slate-500">{row.detalhe}</p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-sm text-black sm:text-[15px]">
                          {row.participacao}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-sm font-bold text-black sm:text-[15px]">
                          {row.score}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.risco)}`}
                          >
                            {row.risco}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.probabilidade)}`}
                          >
                            {row.probabilidade}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-[11px] text-slate-500">{MOCK.notaTabelaDimensao}</p>

              <div className="mt-4 grid gap-6 rounded-lg bg-[#EDF3FD] p-4 sm:p-5 lg:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-[19px] font-bold text-[#306ED0]">RESUMO:</p>
                  <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-700">
                    {MOCK.resumoDimensoes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="min-w-0">
                  <p className="text-[19px] font-bold text-[#306ED0]">AÇÕES RECOMENDADAS:</p>
                  <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-700">
                    {MOCK.acoesRecomendadas.map((acao) => (
                      <li key={acao}>{acao}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </section>

          <section className="pt-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                Inventário de Riscos psicossociais por GHE
              </h2>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full max-sm:min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
                      <th className="px-3 py-2 text-left font-medium">Dimensão</th>
                      <th className="px-3 py-2 text-left font-medium">GHE(S) afetados(s)</th>
                      <th className="px-3 py-2 text-left font-medium">Probabilidade</th>
                      <th className="px-3 py-2 text-left font-medium">Severidade</th>
                      <th className="w-35 px-3 py-2 text-left font-medium">Risco Composto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK.inventario.map((row) => (
                      <tr key={row.dimensao} className="border-b border-[#CCCCCC] last:border-none">
                        <td className="min-w-0 px-3 py-3 text-sm font-bold text-slate-900 sm:text-[15px]">
                          {row.dimensao}
                        </td>
                        <td className="min-w-0 px-3 py-3 text-sm text-slate-800 sm:text-[15px]">{row.ghes}</td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.probabilidade)}`}
                          >
                            {row.probabilidade}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex min-w-[72px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold uppercase sm:min-w-[88px] sm:px-2 sm:text-[10px] ${riscoStyle(row.severidade)}`}
                          >
                            {row.severidade}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex min-w-[88px] justify-center rounded px-2 py-1 text-[10px] font-semibold uppercase ${riscoStyle(row.riscoComposto)}`}
                          >
                            {row.riscoComposto}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50/60 p-4 sm:p-5">
                <p className="text-lg font-bold text-rose-700">{MOCK.prioridadeMaxima.titulo}</p>
                <p className="mt-2 text-sm text-slate-700">{MOCK.prioridadeMaxima.paragrafo1}</p>
              </div>
            </div>
          </section>

          <section className="pt-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="grid items-stretch lg:grid-cols-[minmax(0,330px)_2px_minmax(0,1fr)]">
                <div className="min-w-0 border-b flex flex-col justify-center border-[#CCCCCC] p-4 lg:border-b-0">
                  <h3 className="text-base font-semibold text-slate-900">Metodologias da avaliação</h3>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[13px] uppercase text-slate-500">Instrumento</p>
                      <p className="text-[16px] font-semibold text-slate-900">{MOCK.metodologia.instrumento}</p>
                    </div>
                    <div>
                      <p className="text-[13px] uppercase text-slate-500">Número de itens</p>
                      <p className="text-[16px] font-semibold text-slate-900">{MOCK.metodologia.itens}</p>
                    </div>
                  </div>
                </div>
                <div className="hidden h-[115px] my-auto bg-[#CCCCCC] lg:block" aria-hidden />
                <div className="min-w-0 p-4">
                  <h3 className="text-base font-semibold text-slate-900">Nota</h3>
                  <p className="mt-2 text-sm leading-[1.1] text-slate-700 ">{MOCK.notaLegal}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="pt-6">
            <div className="rounded-xl  p-5 sm:p-6">
              <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">Assinaturas</h3>

              <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid max-w-[760px] flex-1 gap-6 lg:grid-cols-2 lg:gap-9">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px]" style={{ color: colors.black }}>
                      Assinatura do profissional habilitado
                    </p>
                    <button
                      type="button"
                      data-pdf-exclude
                      onClick={() => router.push('/relatorio/laudo/completar-assinaturas')}
                      className="mt-5 inline-flex w-full cursor-pointer items-center justify-center rounded-md px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide sm:text-xs"
                      style={{ color: colors.pinkText, backgroundColor: colors.pinkLight }}
                    >
                      Dados incompletos, Completar agora 👋
                    </button>

                    <div className="mt-7 border-t border-black/80" />

                    <p className="mt-3 text-[18px] font-medium leading-none text-black/20">Nome completo</p>
                    <p className="mt-1.5 text-[13px] text-black/20">
                      Especialidade | Documento
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px]" style={{ color: colors.black }}>
                      Ciência do representante legal da empresa
                    </p>
                    <button
                      type="button"
                      data-pdf-exclude
                      onClick={() => router.push('/relatorio/laudo/completar-assinaturas')}
                      className="mt-5 inline-flex w-full cursor-pointer items-center justify-center rounded-md px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide sm:text-xs"
                      style={{ color: colors.pinkText, backgroundColor: colors.pinkLight }}
                    >
                      Dados incompletos, Completar agora 👋
                    </button>

                    <div className="mt-7 border-t border-black/80" />

                    <p className="mt-3 text-[18px] font-medium leading-none text-black/20">Nome completo</p>
                    <p className="mt-1.5 text-[13px] text-black/20">Cargo | CPF 000.000.000-00</p>
                  </div>
                </div>

                <div className="mt-2 flex justify-end lg:mt-0 lg:shrink-0">
                  <button
                    type="button"
                    data-pdf-exclude
                    disabled={gerandoPdf}
                    onClick={baixarPdf}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:pointer-events-none disabled:opacity-40"
                    style={{ backgroundColor: colors.blue }}
                  >
                    {gerandoPdf ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                    BAIXAR PDF
                  </button>
                </div>
              </div>

            </div>

          </section>

          <footer className="px-2 py-6 text-slate-800 sm:px-6 sm:py-7">
            <div
              aria-hidden
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#BDBDBD] text-[8px] font-semibold tracking-[0.08em] text-white "
            >
              SENTIA
            </div>
            <p className="mt-3 max-w-[320px] text-[12px] font-medium leading-snug sm:text-xs">
              Sentia é a sua plataforma especializada em adequação das empresas à normativa do Governo do Brasil NR-1 de modo simples e prático colhendo insights valiosos dos seus colaboradores.
            </p>
            <p className="mt-2 max-w-[350px] wrap-break-word text-[12px] leading-snug sm:text-xs">
              CNPJ 62.883.126/0001-09 | Rua Pais Leme, 215 - Pinheiros São Paulo - SP. 05424-150
            </p>
            <p className="mt-1 text-[12px] leading-snug sm:text-xs">© {new Date().getFullYear()} Sentia. Todos os direitos reservados.</p>
            <p className="mt-1 text-[12px] leading-snug sm:text-xs">
              Criado com <span className="text-pink-500">♥</span> pelo time da Sentia
            </p>
          </footer>
        </div>
      </div>
    </div>
  )
}
