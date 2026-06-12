'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Info, Sparkles } from 'lucide-react'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import { IconeInsightsDRE } from '@/icons/icons'
import { formatarMoedaCompacta } from '@/utils/formatarMoedaCompacta'
import type {
  ImpactoFinanceiroBanner,
  ImpactoFinanceiroCustoEvitavel,
  ImpactoFinanceiroData,
  ImpactoFinanceiroDecomposicaoItem,
  ImpactoFinanceiroOndeEstaRisco,
  ImpactoFinanceiroMarco,
  ImpactoFinanceiroProtecaoSentia,
  ImpactoFinanceiroRiscoCard,
} from '@/types/api/impacto-financeiro'

const ORDEM_MARCOS_PROTECAO: ImpactoFinanceiroMarco['id'][] = [
  'laudo_emitido',
  'plano_acao_ativo',
  'comunicacao_registrada',
]

function ordenarMarcosProtecao(marcos: ImpactoFinanceiroMarco[]): ImpactoFinanceiroMarco[] {
  return [...marcos].sort(
    (a, b) => ORDEM_MARCOS_PROTECAO.indexOf(a.id) - ORDEM_MARCOS_PROTECAO.indexOf(b.id),
  )
}

const DRE_CORES = {
  heroBg: '#CCCCCC',
  multaNr1Bg: '#FFEDD5',
  multaNr1Text: '#C2410C',
  impactoBg: '#FCE7F3',
  impactoText: '#DB2777',
  residual: '#7F1D1D',
  critico: '#7F1D1D',
  criticoText: '#FFFFFF',
  elevadoBg: '#FCE7F3',
  elevadoText: '#DB2777',
  blindagemBg: '#DCFCE7',
  blindagemText: '#16A34A',
} as const

const ALTURA_BARRA = 'h-[50px]'
const VALOR_PRINCIPAL = 'text-[2.75rem] font-bold leading-none tracking-tight sm:text-5xl'

function formatarDataHoje(): string {
  return new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function extrairData<T>(payload: T | { data: T; success?: boolean }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

function formatarBanner(banner: ImpactoFinanceiroBanner): string {
  const partes: string[] = []
  if (banner.setorDescricao) partes.push(`Setor: ${banner.setorDescricao}`)
  if (banner.cnae) partes.push(`CNAE ${banner.cnae}`)
  if (banner.grauRisco != null) partes.push(`Grau de Risco ${banner.grauRisco}`)
  if (banner.totalColaboradores != null) {
    partes.push(`${banner.totalColaboradores.toLocaleString('pt-BR')} colaboradores`)
  }
  return partes.join(' · ')
}

function formatarGhes(ghes: ImpactoFinanceiroRiscoCard['ghesAfetados']): string {
  if (ghes === 'todos') return 'todos'
  return ghes
    .map((g) => {
      const numero = g.replace(/^GHE-?/i, '').trim()
      return /^\d+$/.test(numero) ? numero.padStart(2, '0') : numero
    })
    .filter(Boolean)
    .join(', ')
}

function labelClassificacao(classificacao: ImpactoFinanceiroRiscoCard['classificacao']): string {
  return classificacao === 'CRÍTICO' ? 'CRÍTICO' : 'ELEVADO'
}

function estiloBadgeClassificacao(classificacao: ImpactoFinanceiroRiscoCard['classificacao']): {
  backgroundColor: string
  color: string
} {
  if (classificacao === 'CRÍTICO') {
    return { backgroundColor: DRE_CORES.critico, color: DRE_CORES.criticoText }
  }
  return { backgroundColor: DRE_CORES.elevadoBg, color: DRE_CORES.elevadoText }
}

function EstadoVazio({
  titulo,
  mensagem,
  acao,
}: {
  titulo: string
  mensagem: string
  acao?: { label: string; href: string }
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-20 text-center">
      <IconeInsightsDRE className="size-12 opacity-40" aria-hidden />
      <h1 className="text-xl font-bold text-slate-900">{titulo}</h1>
      <p className="text-sm text-slate-600">{mensagem}</p>
      {acao ? (
        <Link href={acao.href}>
          <Button text={acao.label} />
        </Link>
      ) : null}
    </div>
  )
}

function BarraComposicao({
  composicao,
  total,
}: {
  composicao: ImpactoFinanceiroCustoEvitavel['composicao']
  total: number
}) {
  const pctMulta = composicao.multaNr1.percentual
  const pctImpacto = composicao.impactoTrabalhista.percentual

  return (
    <div className="mt-6 space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-semibold text-slate-700">Composição</span>
        <span>{formatarMoedaCompacta(total, { sufixo: '/ano' })}</span>
      </div>

      <div className={`flex overflow-hidden rounded-xl ${ALTURA_BARRA}`}>
        <div
          className="flex min-w-0 flex-col justify-center px-3 leading-tight"
          style={{
            width: `${pctMulta}%`,
            backgroundColor: DRE_CORES.multaNr1Bg,
            color: DRE_CORES.multaNr1Text,
          }}
        >
          <span className="truncate text-[11px] font-semibold">Multas NR-1</span>
          <span className="truncate text-xs font-bold">
            {formatarMoedaCompacta(composicao.multaNr1.valor, { sufixo: '/ano' })}
          </span>
        </div>
        <div
          className="flex min-w-0 flex-col items-end justify-center px-3 text-right leading-tight"
          style={{
            width: `${pctImpacto}%`,
            backgroundColor: DRE_CORES.impactoBg,
            color: DRE_CORES.impactoText,
          }}
        >
          <span className="truncate text-[11px] font-semibold">Impacto trabalhista</span>
          <span className="truncate text-xs font-bold">
            {formatarMoedaCompacta(composicao.impactoTrabalhista.valor, { sufixo: '/ano' })}
          </span>
        </div>
      </div>
    </div>
  )
}

function CardCustoEvitavel({ custo }: { custo: ImpactoFinanceiroCustoEvitavel }) {
  return (
    <div className="flex flex-1 flex-col rounded-2xl bg-white p-6 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-900">
        Custo evitável ESTIMADO
      </p>
      <p className={`mt-4 text-slate-900 ${VALOR_PRINCIPAL}`}>
        {formatarMoedaCompacta(custo.totalAnual, { sufixo: '/ano' })}
      </p>
      <p className="mt-4 text-sm leading-relaxed text-slate-500">
        Projeção do potencial de perda evitável para uma empresa do seu setor e porte. Soma a
        exposição regulatória NR-1 (já calculada pelo Laudo) com o impacto trabalhista estimado a
        partir de médias setoriais.
      </p>
      <div className="mt-auto">
        <BarraComposicao composicao={custo.composicao} total={custo.totalAnual} />
      </div>
    </div>
  )
}

function CardProtecaoSentia({ protecao }: { protecao: ImpactoFinanceiroProtecaoSentia }) {
  const valorExibido = protecao.ativa ? protecao.valor : 0
  const pctBlindagem = Math.round(protecao.percentualProtecao * 100)

  return (
    <div className="flex flex-1 flex-col rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold text-slate-900">Proteção Sentia</p>
        {protecao.ativa ? (
          <span
            className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: DRE_CORES.blindagemBg,
              color: DRE_CORES.blindagemText,
            }}
          >
            Blindagem NR1 – {pctBlindagem}%
          </span>
        ) : null}
      </div>

      <p className={`mt-4 text-slate-900 ${VALOR_PRINCIPAL}`}>
        {formatarMoedaCompacta(valorExibido)}
      </p>

      <ul className="mt-5 space-y-2.5">
        {ordenarMarcosProtecao(protecao.marcos).map((marco) => (
          <li key={marco.id} className="flex items-center gap-2.5 text-sm text-slate-700">
            <span
              className="flex size-5 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: marco.atendido ? DRE_CORES.blindagemBg : '#F1F5F9',
                color: marco.atendido ? DRE_CORES.blindagemText : '#94A3B8',
              }}
            >
              <Check size={12} strokeWidth={3} aria-hidden />
            </span>
            {marco.label}
          </li>
        ))}
      </ul>

      <div
        className={`mt-auto flex flex-col justify-center rounded-xl px-4 text-white ${ALTURA_BARRA}`}
        style={{ backgroundColor: DRE_CORES.residual }}
      >
        <p className="text-[11px] font-medium leading-tight opacity-90">Exposição residual</p>
        <p className="text-base font-bold leading-tight">
          {formatarMoedaCompacta(protecao.exposicaoResidual, { sufixo: '/ano' })}
        </p>
      </div>
    </div>
  )
}

function CardExposicaoMapeada({
  exposicao,
}: {
  exposicao: ImpactoFinanceiroOndeEstaRisco['exposicaoMapeada']
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-sm font-bold text-slate-900">
        Exposição mapeada por dimensão crítica
      </h2>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
          <strong className="font-semibold text-slate-700">
            {formatarMoedaCompacta(exposicao.totalMapeado)}
          </strong>{' '}
          de{' '}
          <strong className="font-semibold text-slate-700">
            {formatarMoedaCompacta(exposicao.exposicaoResidual)}
          </strong>{' '}
          de exposição residual têm correlação direta identificada com dimensões em risco no seu
          Laudo.
        </p>
        <p className={`shrink-0 text-slate-900 ${VALOR_PRINCIPAL}`}>
          {formatarMoedaCompacta(exposicao.totalMapeado, { sufixo: '/ano' })}
        </p>
      </div>
    </div>
  )
}

const SUBTEXTO_INDICADOR: Record<string, string> = {
  'Multas NR-1': 'Exposição regulatória (autuação × headcount)',
  'Litígios Trabalhistas': 'Reclamações trabalhistas projetadas',
  'Afastamentos INSS': 'Afastamentos previdenciários por saúde',
  Absenteísmo: 'Dias perdidos por ausências curtas',
  Turnover: 'Desligamentos e custo de substituição',
}

const UNIDADE_MULTIPLICADOR: Record<string, string> = {
  'Litígios Trabalhistas': '/ litígio',
  'Afastamentos INSS': '/ afastamento',
  Absenteísmo: '/ dia',
  Turnover: '/ desligamento',
}

function subtituloIndicador(indicador: string): string | undefined {
  return SUBTEXTO_INDICADOR[indicador]
}

function formatarVolumeDecomposicao(item: ImpactoFinanceiroDecomposicaoItem): {
  primario: string
  secundario: string
} {
  const chave = item.indicador.toLowerCase()

  if (chave.includes('multas') || chave.includes('nr-1')) {
    return {
      primario: item.volumeAnual.toLocaleString('pt-BR'),
      secundario: 'Expostos',
    }
  }

  if (chave.includes('absente')) {
    return {
      primario: `${item.volumeAnual.toLocaleString('pt-BR')} dias /ano`,
      secundario: `${item.volumeMensal.toLocaleString('pt-BR')} dias /mês`,
    }
  }

  return {
    primario: `${item.volumeAnual.toLocaleString('pt-BR')} /ano`,
    secundario: `${item.volumeMensal.toLocaleString('pt-BR')} /mês`,
  }
}

function formatarMultiplicadorDecomposicao(item: ImpactoFinanceiroDecomposicaoItem): {
  primario: string
  secundario: string
} {
  const chave = item.indicador.toLowerCase()

  if (chave.includes('multas') || chave.includes('nr-1')) {
    return {
      primario: item.multiplicadorDescricao,
      secundario: 'valor regulamentado',
    }
  }

  const unidade = UNIDADE_MULTIPLICADOR[item.indicador] ?? ''
  const valor = item.multiplicador.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })

  return {
    primario: unidade ? `${valor} ${unidade}` : valor,
    secundario: item.multiplicadorDescricao,
  }
}

function formatarTaxaSetorial(taxa: string): { primario: string; secundario?: string } {
  const texto = taxa.trim()
  const entreParenteses = /^(.+?)\s*\((.+)\)\s*$/.exec(texto)
  if (entreParenteses) {
    return {
      primario: entreParenteses[1].trim(),
      secundario: entreParenteses[2].trim(),
    }
  }
  const partes = texto.split(' · ')
  if (partes.length >= 2) {
    return {
      primario: partes[0].trim(),
      secundario: partes.slice(1).join(' · ').trim(),
    }
  }
  return { primario: texto }
}

function CelulaDupla({
  primario,
  secundario,
  alinhamento = 'left',
}: {
  primario: string
  secundario?: string
  alinhamento?: 'left' | 'right'
}) {
  return (
    <div className={alinhamento === 'right' ? 'text-right' : 'text-left'}>
      <p className="text-sm font-semibold leading-snug text-slate-900">{primario}</p>
      {secundario ? (
        <p className="mt-0.5 text-xs leading-snug text-slate-400">{secundario}</p>
      ) : null}
    </div>
  )
}

function TabelaDecomposicao({ itens }: { itens: ImpactoFinanceiroDecomposicaoItem[] }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-6 space-y-3">
        <img
          className="mb-2 h-10 w-10"
          src="/betaProfileMan2.png"
          alt=""
          aria-hidden
        />
        <h2 className="text-xl font-bold text-slate-900">Decomposição da Exposição</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-500">
          Quebra do Custo Evitável Estimado nos quatro vetores que mais pesam na DRE de empresas do
          seu setor. Cada valor é calculado como (taxa setorial × headcount) × multiplicador Sentia.
        </p>
        <p className="flex items-start gap-2 text-xs text-slate-400">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            O indicador &quot;Multas NR-1&quot; é calculado automaticamente via Laudo, os demais
            indicadores são apresentados por estimativas setoriais.
          </span>
        </p>
      </div>

      <table className="w-full table-fixed text-left">
        <colgroup>
          <col className="w-[40%]" />
          <col className="w-[14%]" />
          <col className="w-[25%]" />
          <col className="w-[30%]" />
          <col className="w-[16%]" />
        </colgroup>
        <thead>
          <tr className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <th className="px-3 py-2.5 font-semibold">Indicador</th>
            <th className="px-3 py-2.5 font-semibold">Volume est./ano</th>
            <th className="px-3 py-2.5 font-semibold">Taxa setorial</th>
            <th className="px-3 py-2.5 font-semibold">Multiplicador Sentia</th>
            <th className="px-3 py-2.5 text-right font-semibold">R$ anualizado</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => {
            const volume = formatarVolumeDecomposicao(item)
            const multiplicador = formatarMultiplicadorDecomposicao(item)
            const taxa = formatarTaxaSetorial(item.taxaSetorial)

            return (
              <tr key={item.indicador} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-4 align-top">
                  <CelulaDupla
                    primario={item.indicador}
                    secundario={subtituloIndicador(item.indicador)}
                  />
                </td>
                <td className="px-3 py-4 align-top">
                  <CelulaDupla primario={volume.primario} secundario={volume.secundario} />
                </td>
                <td className="px-3 py-4 align-top">
                  <CelulaDupla primario={taxa.primario} secundario={taxa.secundario} />
                </td>
                <td className="px-3 py-4 align-top">
                  <CelulaDupla
                    primario={multiplicador.primario}
                    secundario={multiplicador.secundario}
                  />
                </td>
                <td className="px-3 py-4 align-top">
                  <CelulaDupla
                    primario={formatarMoedaCompacta(item.valorAnual)}
                    alinhamento="right"
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}

function CardRisco({ card }: { card: ImpactoFinanceiroRiscoCard }) {
  const badge = estiloBadgeClassificacao(card.classificacao)

  return (
    <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
          style={badge}
        >
          {labelClassificacao(card.classificacao)}
        </span>
        <h3 className="text-sm font-bold text-slate-900">{card.dimensao}</h3>
      </div>

      <p className="mt-4 text-[2rem] font-bold leading-none text-slate-900">
        {formatarMoedaCompacta(card.valorAnual)}
        <span className="ml-0.5 text-lg font-normal text-slate-700">/ano</span>
      </p>

      <div className="mt-auto pt-2">
        <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
          GHEs afetados: {formatarGhes(card.ghesAfetados)}
        </div>
      </div>
    </div>
  )
}

function SecaoOndeEstaRisco({
  ondeEstaRisco,
  mensagemDimensoes,
}: {
  ondeEstaRisco: ImpactoFinanceiroOndeEstaRisco | null
  mensagemDimensoes?: string
}) {
  if (!ondeEstaRisco) {
    if (!mensagemDimensoes) return null
    return (
      <section className="rounded-xl border border-slate-200/80 bg-white p-5 text-sm text-slate-600 shadow-sm">
        {mensagemDimensoes}
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900">Onde está o Risco?</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          Leitura cruzada entre as dimensões críticas identificadas no Laudo NR-1 e os indicadores
           financeiros estimados. Aponta onde concentrar ação para reduzir a exposição residual 
           com maior eficiência.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ondeEstaRisco.cards.map((card) => (
          <CardRisco key={card.secaoId} card={card} />
        ))}
      </div>
    </section>
  )
}

function ConteudoImpactoFinanceiro({
  data,
}: {
  data: Extract<
    ImpactoFinanceiroData,
    { estado: 'ok' } | { estado: 'sem_headcount' }
  >
}) {
  const { custoEvitavel, protecaoSentia, decomposicao, banner } = data
  const ondeEstaRisco = data.estado === 'ok' ? data.ondeEstaRisco : null
  const mensagemDimensoes = data.estado === 'ok' ? data.mensagemDimensoes : undefined
  const avisoHeadcount = data.estado === 'sem_headcount' ? data.mensagem : null

  const valorProtegido = protecaoSentia.ativa ? protecaoSentia.valor : 0
  const textoBanner = formatarBanner(banner)

  return (
    <>
      <section style={{ backgroundColor: DRE_CORES.heroBg }} className="px-5 pb-8 pt-6">
        <div className="mx-auto max-w-6xl space-y-5">
          {avisoHeadcount ? (
            <div
              className="rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              role="status"
            >
              {avisoHeadcount}
            </div>
          ) : null}

          <header className="space-y-4">
            <h1 className="max-w-4xl text-2xl font-bold leading-snug text-white sm:text-[1.75rem]">
              Sua empresa está exposta a{' '}
              <span className="font-extrabold">
                {formatarMoedaCompacta(custoEvitavel.totalAnual)}
              </span>{' '}
              em Riscos evitáveis. A Sentia já protegeu{' '}
              <span className="font-extrabold">{formatarMoedaCompacta(valorProtegido)}</span> desse
              valor.
            </h1>

            <p className="flex flex-wrap items-center gap-2 text-sm text-white/90">
              <span>Veja abaixo a decomposição dos Custos evitados</span>
              <Sparkles size={12} className="text-white/70" aria-hidden />
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {formatarDataHoje()}
              </span>
            </p>
          </header>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
            <CardCustoEvitavel custo={custoEvitavel} />
            <CardProtecaoSentia protecao={protecaoSentia} />
          </div>

          {ondeEstaRisco?.exposicaoMapeada ? (
            <CardExposicaoMapeada exposicao={ondeEstaRisco.exposicaoMapeada} />
          ) : null}

          {textoBanner ? (
            <p className="text-xs italic text-white/75">
              *Estimativas calculadas a partir do perfil setorial da sua empresa. {textoBanner}
            </p>
          ) : null}
        </div>
      </section>

      <section className="bg-white px-5 py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <TabelaDecomposicao itens={decomposicao} />

          <SecaoOndeEstaRisco
            ondeEstaRisco={ondeEstaRisco}
            mensagemDimensoes={mensagemDimensoes}
          />
        </div>
      </section>
    </>
  )
}

export default function InsightsDrePage() {
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [dados, setDados] = useState<ImpactoFinanceiroData | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    setErro(null)
    try {
      const raw = await nextClient<ImpactoFinanceiroData | { data: ImpactoFinanceiroData }>(
        '/api/empresa/impacto-financeiro',
      )
      setDados(extrairData(raw))
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar os insights DRE'))
      setDados(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-white">
        <AppLoading />
      </div>
    )
  }

  if (erro) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-center text-sm text-red-600">{erro}</p>
        <Button text="Tentar novamente" onClick={carregar} />
      </div>
    )
  }

  if (!dados) return null

  if (dados.estado === 'sem_questionario_finalizado') {
    return (
      <div className="bg-white">
        <EstadoVazio
          titulo="Insights DRE"
          mensagem={dados.mensagem}
          acao={{ label: 'Ir para questionários', href: '/questionnaire/list' }}
        />
      </div>
    )
  }

  if (dados.estado === 'sem_laudo') {
    return (
      <div className="bg-white">
        <EstadoVazio
          titulo="Insights DRE"
          mensagem={dados.mensagem}
          acao={{
            label: 'Emitir Laudo NR-1',
            href: `/relatorio/${encodeURIComponent(dados.questionarioId)}`,
          }}
        />
      </div>
    )
  }

  return (
    <div className="bg-white">
      <ConteudoImpactoFinanceiro data={dados} />
    </div>
  )
}
