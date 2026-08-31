'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Plus, ThumbsUp } from 'lucide-react'
import {
  compararSentimentoHojeMelhorPrimeiro,
  indiceSentimentoHoje,
  labelGestaoEmocional,
  SENTIMENTO_HOJE_CORES,
  SENTIMENTO_HOJE_ICONES,
} from '@/app/components/questionario/tipoPerguntas/sentimentoHoje'
import { colors } from '@/app/colors'
import { APP_CHECKBOX_GREEN } from '@/app/components/ui/appCheckbox'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { extrairMensagemErro } from '@/app/service/error'
import { NextClientError, nextClient } from '@/app/service/nextClient'
import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'
import type {
  AlertaRegulatorio,
  DistribuicaoCategoria,
  InsightsRiscosData,
} from '@/types/api/insights-riscos'
import { percentualNumero, valorPercentual } from '@/utils/formatarNumero'
import { extrairData } from '@/utils/extrairData'
import { DRE_CORES, HREF_PLANOS_INSIGHTS_RISCOS, type InsightsDreAbaId } from './constants'
import type {
  PlanoAcaoInsightsRiscos,
  PlanoAcaoInsightsRiscosListResponse,
} from '@/types/api/insights-riscos-plano-acao'
import {
  BENCHMARK_GENERO,
  BENCHMARK_PCD,
  BENCHMARK_RACA,
  corExposicao,
  DADOS_INSIGHTS_RISCOS_VAZIO,
} from './insightsRiscos.constants'
import MenuInsightsDre from './MenuInsightsDre'
import { useEscopoExposicao } from './useEscopoExposicao'
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'

const HREF_NOVO_QUESTIONARIO = '/questionnaire/new'
const BORDA_CARD = '#E8E8E8'
const FUNDO_CTA_VAZIO = '#EDF3FD'
const COR_DESABILITADO = '#CCCCCC'

function BlocoSkeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`} aria-hidden />
}

function CardScoreRiscoSkeleton() {
  return (
    <div
      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
      aria-busy="true"
      aria-label="Carregando score de risco"
    >
      <div className="relative grid grid-cols-1 md:grid-cols-2">
        <div className="flex flex-col items-center px-2 text-center md:pr-8">
          <BlocoSkeleton className="h-9 w-48" />
          <BlocoSkeleton className="mt-3 h-16 w-36" />
        </div>
        <div className="mt-8 flex flex-col border-t border-slate-200 px-2 pt-8 md:mt-0 md:border-t-0 md:pl-8 md:pt-0">
          <BlocoSkeleton className="mx-auto h-9 w-56" />
          <div className="mt-3 flex justify-center gap-8 sm:gap-10">
            <BlocoSkeleton className="h-16 w-24" />
            <BlocoSkeleton className="h-16 w-24" />
          </div>
        </div>
        <BlocoSkeleton className="mt-6 h-10 w-full md:pr-8" />
        <BlocoSkeleton className="mt-6 h-10 w-full border-t border-slate-200 pt-6 md:border-t-0 md:pl-8 md:pt-0" />
        <div
          aria-hidden
          className="absolute bottom-0 top-0 left-1/2 hidden w-px -translate-x-1/2 bg-slate-200 md:block"
        />
      </div>
    </div>
  )
}

function BotaoNovoQuestionario({ className = '' }: { className?: string }) {
  return (
    <Link href={HREF_NOVO_QUESTIONARIO}>
      <Button
        text="NOVO QUESTIONÁRIO"
        icon={Plus}
        className={`text-xs font-bold uppercase tracking-wide ${className}`}
        style={{ backgroundColor: colors.blueButton }}
      />
    </Link>
  )
}

function CardEstadoVazio({
  titulo,
  subtitulo,
  exibirBotao,
}: {
  titulo: string
  subtitulo: string
  exibirBotao: boolean
}) {
  return (
    <div className="rounded-2xl p-6" style={{ backgroundColor: FUNDO_CTA_VAZIO }}>
      <h3 className="text-[20px] font-bold" style={{ color: COR_DESABILITADO }}>
        {titulo}
      </h3>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-700">
        Descubra onde estão os riscos e mais insights coletando dados com um simples questionário. <br />
        <span className="font-bold">Clique no botão abaixo e experimente agora!</span>
      </p>
      {exibirBotao ? (
        <div className="mt-4">
          <BotaoNovoQuestionario className="p-2" />
        </div>
      ) : null}
      {subtitulo ? <p className="mt-3 text-xs text-slate-500">{subtitulo}</p> : null}
    </div>
  )
}

function CardScoreRisco({ dados }: { dados: InsightsRiscosData }) {
  const { scoreRisco } = dados

  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="relative grid grid-cols-1 md:grid-cols-2">
        <div className="flex flex-col items-center px-2 text-center md:pr-8">
          <p className="text-[35px] font-bold text-black">Score de Risco</p>
          <p className="mt-3 text-[65px] font-bold leading-none tracking-tight text-black">
            {scoreRisco.score}/100
          </p>
        </div>

        <div className="mt-8 flex flex-col border-t border-slate-200 px-2 pt-8 md:mt-0 md:border-t-0 md:pl-8 md:pt-0">
          <p
            className="text-center text-[35px] font-bold"
            style={{ color: corExposicao(scoreRisco.exposicao.faixa) }}
          >
            {scoreRisco.exposicao.label}
          </p>
          <div className="mt-3 flex justify-center gap-8 sm:gap-10">
            <div className="text-center">
              <p className="text-xs font-bold text-black">Alertas regulatórios:</p>
              <p className="mt-2 text-4xl font-bold leading-none text-black sm:text-5xl">
                {scoreRisco.contadores.alertasRegulatorios}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-black">Riscos elevados:</p>
              <p className="mt-2 text-4xl font-bold leading-none text-black sm:text-5xl">
                {scoreRisco.contadores.riscosElevados}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 w-full px-2 text-left text-xs leading-relaxed font-semibold text-black md:mt-4 md:pr-8">
          O Score de Risco é calculado com base nos indicadores previamente coletados dos seus
          Colaboradores bem como não-conformidades regulatórias da sua empresa.
        </p>

        <p className="mt-6 w-full border-t border-slate-200 pt-6 text-left text-xs leading-relaxed font-semibold text-black md:mt-4 md:border-t-0 md:pl-8 md:pt-0">
          {scoreRisco.fraseDinamica}
        </p>

        <div
          aria-hidden
          className="absolute bottom-0 top-0 left-1/2 hidden w-px -translate-x-1/2 bg-slate-200 md:block"
        />
      </div>
    </div>
  )
}

function CardScoreRiscoVazio() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="relative grid grid-cols-1 md:grid-cols-2">
        <div className="flex flex-col items-center px-2 text-center md:pr-8">
          <p className="text-[35px] font-bold" style={{ color: COR_DESABILITADO }}>
            Score de Risco
          </p>
          <p
            className="mt-3 text-[65px] font-bold leading-none tracking-tight"
            style={{ color: COR_DESABILITADO }}
          >
            0/100
          </p>
        </div>
        <div className="mt-8 flex flex-col border-t border-slate-200 px-2 pt-8 md:mt-0 md:border-t-0 md:pl-8 md:pt-0">
          <p className="text-center text-[35px] font-bold" style={{ color: COR_DESABILITADO }}>
            Exposição: ?
          </p>
          <div className="mt-3 flex justify-center gap-8 sm:gap-10">
            <div className="text-center">
              <p className="text-xs font-bold text-black">Alertas regulatórios:</p>
              <p
                className="mt-2 text-4xl font-bold leading-none sm:text-5xl"
                style={{ color: COR_DESABILITADO }}
              >
                0
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-black">Riscos elevados:</p>
              <p
                className="mt-2 text-4xl font-bold leading-none sm:text-5xl"
                style={{ color: COR_DESABILITADO }}
              >
                0
              </p>
            </div>
          </div>
        </div>
        <p className="mt-6 w-full px-2 text-left text-xs leading-relaxed font-semibold text-black md:mt-4 md:pr-8">
          O Score de Risco é calculado com base nos indicadores previamente coletados dos seus
          Colaboradores bem como não-conformidades regulatórias da sua empresa.
        </p>
        <p className="mt-6 w-full border-t border-slate-200 pt-6 text-left text-xs leading-relaxed font-semibold text-black md:mt-4 md:border-t-0 md:pl-8 md:pt-0">
          Insights sobre não-conformidades regulatórias ativa o risco jurídico.
        </p>
        <div
          aria-hidden
          className="absolute bottom-0 top-0 left-1/2 hidden w-px -translate-x-1/2 bg-slate-200 md:block"
        />
      </div>
    </div>
  )
}

function classeValorMetrica(valor: string): string {
  if (valor.length <= 10) return 'text-[30px] font-bold leading-none text-slate-900'
  return 'text-lg font-bold leading-snug text-slate-900'
}

function alertaDocumental(alerta: AlertaRegulatorio): boolean {
  return (
    alerta.tipo === 'nao_conformidade' &&
    (alerta.codigo === 'cipa' || alerta.codigo === 'relatorioSalarial')
  )
}

function CardAlertaRegulatorio({ alerta }: { alerta: AlertaRegulatorio }) {
  const isCritico = alerta.tipo === 'risco_critico'
  const isDocumental = alertaDocumental(alerta)
  const tagLabel = isCritico ? 'RISCO CRÍTICO' : 'NÃO-CONFORMIDADE'
  const referencia = isCritico ? alerta.referencia : alerta.referenciaLegal

  const metricas = isCritico
    ? [
      { label: 'Valor atual', valor: alerta.valorAtual },
      { label: 'Limiar de risco', valor: alerta.limiarRisco },
      { label: 'Colaboradores expostos', valor: `~${alerta.expostos}` },
    ]
    : [
      { label: 'Valor atual', valor: alerta.valorAtual },
      { label: 'Mín. exigido', valor: alerta.minimoExigido },
      {
        label: 'Vagas em falta',
        valor: alerta.vagasFalta != null ? `~${alerta.vagasFalta}` : '—',
      },
    ]

  const destaqueLabel = isCritico ? 'Passivo potencial por reconhecimento:' : 'Exposição estimada:'
  const destaqueValor = isCritico ? alerta.passivoPotencial : (alerta.exposicaoEstimada ?? '—')

  return (
    <article
      className="flex h-full flex-col rounded-[6px] border p-4"
      style={{
        borderColor: '#E3E3E3',
        backgroundColor: isCritico ? '#FBDCEA' : '#FFFFFF',
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="rounded-[4px] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide"
          style={
            isCritico
              ? { backgroundColor: 'white', color: '#DC2626' }
              : { backgroundColor: '#FCE7F3', color: '#DB2777' }
          }
        >
          {tagLabel}
        </span>
        <span className="text-[11px] text-slate-500">{referencia}</span>
      </div>
      {isDocumental ? (
        <>
          <h3 className="mt-2 text-[20px] font-bold leading-snug text-slate-900">{alerta.titulo}</h3>
          <p className="mt-auto pt-4 text-[11.5px] leading-relaxed text-black">{alerta.descricao}</p>
        </>
      ) : (
        <>
          <h3 className="mt-2 text-[20px] font-bold text-slate-900">{alerta.titulo}</h3>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {metricas.map((metrica) => (
              <div key={metrica.label} className="min-w-0">
                <p className="text-[11px] text-black">{metrica.label}</p>
                <p className={classeValorMetrica(metrica.valor)}>{metrica.valor}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 text-left">
            <p className="text-[11px] text-black">{destaqueLabel}</p>
            <p className="text-base font-bold leading-snug text-[#DB2777] sm:text-lg">{destaqueValor}</p>
            <p className="text-[11.5px] leading-relaxed text-black">{alerta.descricao}</p>
          </div>
        </>
      )}
    </article>
  )
}

function CardInsightComRisco({
  insight,
}: {
  insight: InsightsRiscosData['insights'][number]
}) {
  const isElevado = insight.nivel === 'ELEVADO'

  return (
    <article
      className="flex h-full flex-col rounded-[6px] border bg-white p-3"
      style={{ borderColor: BORDA_CARD }}
    >
      <div className="flex items-center gap-2">
        <span
          className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
          style={{
            backgroundColor: isElevado ? '#FFEDD5' : '#E4FBF0',
            color: isElevado ? '#EA580C' : '#16A34A',
          }}
        >
          {insight.nivel}
        </span>
        <span className="truncate text-xs font-bold uppercase tracking-wide text-black">
          {insight.nome}
        </span>
      </div>
      <p className="mt-3 text-4xl font-bold leading-none text-black">
        {insight.valorDestaque.percentual}%
      </p>
      <p className="mt-2 mb-2 text-sm text-black">{insight.valorDestaque.descricao}</p>
      <div
        className="mt-auto  flex min-h-[5.75rem] flex-col rounded-lg px-3 py-2.5"
        style={{ backgroundColor: isElevado ? '#FFEDD5' : '#EBEBEB' }}
      >
        <p
          className="text-[10px] font-bold uppercase tracking-wide"
          style={{ color: isElevado ? '#EA580C' : '#000000' }}
        >
          {insight.risco.nome}
        </p>
        <p className="mt-1 flex-1 text-[11px] leading-relaxed text-black">{insight.risco.texto}</p>
      </div>
    </article>
  )
}

function CaixaBenchmarkDiversidade({ children }: { children: string }) {
  return (
    <div className="rounded-md bg-[#D1E9F6] px-3 py-2.5 text-[11px] leading-relaxed text-[#1D4ED8]">
      {children}
    </div>
  )
}

function BarraHorizontal({
  label,
  percentual,
  corBarra,
}: {
  label: string
  percentual: number
  corBarra: string
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm text-black">
        <span>{label}</span>
        <span className="font-bold tabular-nums">{valorPercentual(percentual)}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-[2px] bg-[#E8E8E8]">
        <div
          className="h-full rounded-[2px] transition-all"
          style={{
            width: `${percentualNumero(percentual)}%`,
            backgroundColor: corBarra,
          }}
        />
      </div>
    </div>
  )
}

function CardDiversidade({
  titulo,
  categoria,
  benchmark,
  corBarra,
}: {
  titulo: string
  categoria: DistribuicaoCategoria
  benchmark: string
  corBarra: string
}) {
  return (
    <article
      className="flex h-full flex-col gap-4 rounded-[6px] border bg-white p-4"
      style={{ borderColor: BORDA_CARD }}
    >
      <h3 className="text-base font-bold text-black">{titulo}</h3>
      <div className="flex-1 space-y-4">
        {categoria.opcoes.map((item) => (
          <BarraHorizontal
            key={item.descricao}
            label={item.descricao}
            percentual={item.percentual}
            corBarra={corBarra}
          />
        ))}
      </div>
      <CaixaBenchmarkDiversidade>{benchmark}</CaixaBenchmarkDiversidade>
    </article>
  )
}

function CardPcdCota({
  pcd,
  desabilitado = false,
}: {
  pcd: InsightsRiscosData['diversidadeInclusao']['pcd']
  desabilitado?: boolean
}) {
  const corValor = desabilitado ? COR_DESABILITADO : '#000000'

  return (
    <article
      className="flex h-full flex-col gap-4 rounded-[6px] border bg-white p-4"
      style={{ borderColor: BORDA_CARD }}
    >
      <h3 className="text-base font-bold text-black">PCD - Cota Legal</h3>
      <div className="flex flex-1 flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-[11px] text-black">Valor atual</p>
            <p className="mt-1 text-[35px] font-bold leading-none" style={{ color: corValor }}>
              {valorPercentual(pcd.percentualAtual)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-black">Min. exigido</p>
            <p className="mt-1 text-[35px] font-bold leading-none" style={{ color: corValor }}>
              {valorPercentual(pcd.cotaMinima)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-black">Vagas em falta</p>
            <p className="mt-1 text-[35px] font-bold leading-none" style={{ color: corValor }}>
              ~{pcd.vagasFalta}
            </p>
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between text-sm text-black">
            <span>Cota preenchida</span>
            <span className="font-bold tabular-nums">{pcd.percentualCumprimento}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-[2px] bg-[#E8E8E8]">
            <div
              className="h-full rounded-[2px] bg-[#74218F] transition-all"
              style={{ width: `${Math.min(100, pcd.percentualCumprimento)}%` }}
            />
          </div>
        </div>
      </div>
      <CaixaBenchmarkDiversidade>{BENCHMARK_PCD}</CaixaBenchmarkDiversidade>
    </article>
  )
}

function SecaoGestaoEmocional({
  gestao,
  desabilitado = false,
}: {
  gestao: NonNullable<InsightsRiscosData['gestaoEmocional']>
  desabilitado?: boolean
}) {
  const sentimentos = [...gestao.distribuicao]
    .sort((a, b) => compararSentimentoHojeMelhorPrimeiro(a.nivel, b.nivel))
    .map((item) => {
      const indice = indiceSentimentoHoje(item.nivel)
      return {
        ...item,
        cor: SENTIMENTO_HOJE_CORES[indice],
        Icon: SENTIMENTO_HOJE_ICONES[indice],
        label: labelGestaoEmocional(item.nivel),
      }
    })

  return (
    <section className="rounded-[6px] border bg-white p-4 sm:p-5" style={{ borderColor: BORDA_CARD }}>
      <p className="text-[25px] font-bold" style={{ color: desabilitado ? COR_DESABILITADO : '#E66124' }}>
        Atenção: {gestao.pctCritico}% em zona Crítica
      </p>
      <p className="mt-1 text-sm text-black">
        ~{gestao.nCritico} colaboradores com estado emocional negativo ou muito negativo.{' '}
        <br />
        Correlaciona com risco de <span className="font-bold">afastamento e litígios.</span>
      </p>

      <div className="mt-2 grid grid-cols-1 divide-y divide-[#E8E8E8] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {sentimentos.map((item) => {
          const Icon = item.Icon
          return (
            <div key={item.nivel} className="flex items-center py-3 sm:px-3 sm:py-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
                <Icon
                  size={28}
                  strokeWidth={2}
                  style={{ color: desabilitado ? COR_DESABILITADO : item.cor }}
                  aria-hidden
                />
              </div>
              <p
                className="min-w-0 text-[13px] leading-snug"
                style={{ color: desabilitado ? COR_DESABILITADO : '#000000' }}
              >
                {item.label}{' '}
                <span style={{ color: desabilitado ? COR_DESABILITADO : '#999999' }}>
                  {item.total}c.
                </span>{' '}
                <span className="font-bold">{valorPercentual(item.percentual)}</span>
              </p>
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex h-6 overflow-hidden rounded-[4px] bg-[#E8E8E8]">
        {sentimentos.map((item) => {
          const largura = percentualNumero(item.percentual)
          if (largura <= 0) return null
          return (
            <div
              key={item.nivel}
              style={{ width: `${largura}%`, backgroundColor: item.cor }}
              title={`${item.label}: ${valorPercentual(item.percentual)}`}
            />
          )
        })}
      </div>
    </section>
  )
}

function BlocoDistribuicaoCategoria({
  categoria,
  indice,
  desabilitado = false,
}: {
  categoria: DistribuicaoCategoria
  indice: number
  desabilitado?: boolean
}) {
  return (
    <div className="min-w-0">
      <p
        className="truncate border-b border-slate-200 pb-2 text-base font-semibold text-slate-900"
        title={categoria.nome}
      >
        {categoria.nome}
      </p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {categoria.opcoes.map((opcao, opcaoIdx) => (
          <li
            key={`${categoria.codigo ?? indice}-${opcao.descricao ?? opcaoIdx}`}
            className="min-w-0"
          >
            <div
              className={`relative flex h-6 w-full min-w-0 items-center overflow-hidden rounded-[2px] ${desabilitado ? 'bg-[#EEEEEE]' : ''
                }`}
            >
              {!desabilitado ? (
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 rounded-[2px] bg-[#EDF3FD]"
                  style={{ width: `${percentualNumero(opcao.percentual)}%` }}
                />
              ) : <div
                className="pointer-events-none absolute inset-y-0 left-0 rounded-[2px] bg-[#CCCCCC]"
                style={{ width: `${1}%` }}
              />}
              <span
                className="relative z-10 min-w-0 flex-1 truncate px-1.5 py-[2px] text-left text-xs font-medium"
                style={{ color: '#1e293b' }}
                title={opcao.descricao?.trim() ? opcao.descricao : undefined}
              >
                {opcao.descricao}
              </span>
              <strong
                className="relative z-10 shrink-0 px-1.5 py-[2px] text-right text-xs font-semibold tabular-nums"
                style={{ color: desabilitado ? COR_DESABILITADO : '#334155' }}
              >
                {valorPercentual(opcao.percentual)}
              </strong>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function compararInsightsComRisco(
  a: InsightsRiscosData['insights'][number],
  b: InsightsRiscosData['insights'][number],
): number {
  if (a.nivel !== b.nivel) return a.nivel === 'ELEVADO' ? -1 : 1
  return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })
}

function SecoesInsightsRiscos({
  dados,
  semQuestionario,
  planosAcao,
}: {
  dados: InsightsRiscosData | null
  semQuestionario: boolean
  planosAcao: PlanoAcaoInsightsRiscos[]
}) {
  const temDados = dados != null && !semQuestionario
  const alertasRegulatorios = dados?.alertasRegulatorios ?? []
  const diversidade = temDados ? dados!.diversidadeInclusao : DADOS_INSIGHTS_RISCOS_VAZIO.diversidadeInclusao
  const gestaoEmocional = temDados
    ? dados!.gestaoEmocional
    : DADOS_INSIGHTS_RISCOS_VAZIO.gestaoEmocional
  const distribuicao = temDados ? dados!.distribuicao : DADOS_INSIGHTS_RISCOS_VAZIO.distribuicao

  const todosPlanosConcluidos =
    planosAcao.length > 0 && planosAcao.every((plano) => plano.status === 'CONCLUIDA')
  const planoComProgresso = planosAcao.some((plano) => plano.status != null)

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            Alertas regulatórios — Ação imediata <span aria-hidden>⚠️</span>
          </h2>
          {temDados ? (
            todosPlanosConcluidos ? (
              <Link
                href={HREF_PLANOS_INSIGHTS_RISCOS}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold uppercase transition-opacity hover:opacity-80"
                style={{ backgroundColor: '#D1FAE5', color: APP_CHECKBOX_GREEN }}
              >
                <ThumbsUp className="size-3.5" aria-hidden />
                PROTEGIDO
              </Link>
            ) : planoComProgresso ? (
              <Link
                href={HREF_PLANOS_INSIGHTS_RISCOS}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold uppercase text-slate-800 transition-colors hover:bg-slate-50"
              >
                Acompanhar
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            ) : (
              <Link
                href={HREF_PLANOS_INSIGHTS_RISCOS}
                className="inline-flex shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: colors.blueButton }}
              >
                CRIAR PLANO +
              </Link>
            )
          ) : null}
        </div>
        {(temDados && alertasRegulatorios.length > 0) ? (
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
            {alertasRegulatorios.map((alerta) => (
              <CardAlertaRegulatorio key={`${alerta.tipo}-${alerta.codigo}`} alerta={alerta} />
            ))}
          </div>
        ) : temDados ? null : (
          <CardEstadoVazio
            titulo="Alertas regulatórios"
            subtitulo=""
            exibirBotao={semQuestionario}
          />
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Insights com risco associado</h2>
        {temDados && dados && dados.insights.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...dados.insights].sort(compararInsightsComRisco).map((insight) => (
              <CardInsightComRisco key={insight.codigo} insight={insight} />
            ))}
          </div>
        ) : temDados ? null : (
          <CardEstadoVazio titulo="Riscos associados" subtitulo="" exibirBotao={semQuestionario} />
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Diversidade &amp; Inclusão</h2>
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
          <CardDiversidade
            titulo="Gênero"
            categoria={diversidade.genero}
            benchmark={BENCHMARK_GENERO}
            corBarra="#21798F"
          />
          <CardDiversidade
            titulo="Raça / Etnia"
            categoria={diversidade.raca}
            benchmark={BENCHMARK_RACA}
            corBarra="#215A8F"
          />
          <CardPcdCota pcd={diversidade.pcd} desabilitado={!temDados} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Gestão emocional</h2>
        {gestaoEmocional ? (
          <SecaoGestaoEmocional gestao={gestaoEmocional} desabilitado={!temDados} />
        ) : (
          <p className="text-sm text-slate-600">
            Dados de gestão emocional não disponíveis para este questionário.
          </p>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Distribuição</h2>
        <section
          className={`rounded-[6px] border p-4 sm:p-6 ${temDados ? 'bg-slate-50/40' : 'bg-white'}`}
          style={{ borderColor: BORDA_CARD }}
        >
          <div className="min-w-0">
            <h2
              className="text-xl font-semibold sm:text-2xl"
              style={{ color: temDados ? '#0f172a' : COR_DESABILITADO }}
            >
              {distribuicao.totalContribuicoes.toLocaleString('pt-BR')} Contribuições
            </h2>
            <p
              className="mt-1 text-xs"
              style={{ color: temDados ? '#64748b' : COR_DESABILITADO }}
            >
              Número dos Colaboradores respondentes.
            </p>
          </div>
          <div className="mt-5 grid min-w-0 grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {distribuicao.categorias.map((categoria, idx) => (
              <BlocoDistribuicaoCategoria
                key={categoria.codigo}
                categoria={categoria}
                indice={idx}
                desabilitado={!temDados}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default function InsightsRiscosTab({
  abaAtiva,
}: {
  abaAtiva: InsightsDreAbaId
}) {
  useRegistrarUsoPlataformaMount('INSIGHTS_RISCOS')
  const { possessivo } = useEscopoExposicao()
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [semQuestionario, setSemQuestionario] = useState(false)
  const [dados, setDados] = useState<InsightsRiscosData | null>(null)
  const [planosAcao, setPlanosAcao] = useState<PlanoAcaoInsightsRiscos[]>([])

  const carregar = useCallback(async () => {
    setLoading(true)
    setErro(null)
    setSemQuestionario(false)

    try {
      const dataReferencia = encodeURIComponent(dataEmissaoRelatorioHoje())
      const raw = await nextClient<InsightsRiscosData | { data: InsightsRiscosData }>(
        `/api/questionario/insights-riscos?dataReferencia=${dataReferencia}`,
      )
      setDados(extrairData(raw))

      try {
        const planosRaw = await nextClient<
          PlanoAcaoInsightsRiscosListResponse | { data: PlanoAcaoInsightsRiscosListResponse }
        >('/api/questionario/insights-riscos/plano-acao')
        const payload = extrairData(planosRaw)
        setPlanosAcao(Array.isArray(payload?.planos) ? payload.planos : [])
      } catch {
        setPlanosAcao([])
      }
    } catch (e) {
      if (e instanceof NextClientError && e.status === 404) {
        setSemQuestionario(true)
        setDados(null)
        setPlanosAcao([])
      } else {
        setErro(extrairMensagemErro(e, 'Não foi possível carregar insights e riscos'))
        setDados(null)
        setPlanosAcao([])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const temDados = dados != null && !semQuestionario

  return (
    <>
      <section style={{ backgroundColor: DRE_CORES.heroBg }} className="px-5 pb-8 pt-8">
        <div className="mx-auto max-w-6xl space-y-5">
          <MenuInsightsDre ativa={abaAtiva} />

          <header>
            <img className="mb-3 h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
            <h1 className="text-2xl font-normal leading-tight text-white sm:text-[1.85rem]">
              <span className="font-bold">
                Análise dos dados coletados nas pesquisas com colaboradores,
              </span>{' '}
              cruzados com riscos trabalhistas e regulatórios{' '}
              {possessivo === 'sua empresa' ? 'da sua empresa' : 'do seu centro de custo'}.
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/90">
              <span>Iniciativa de Compliance</span>
              <span className="rounded-[4px] bg-[#CC9BDC] px-2 py-0.5 text-[10px] font-bold text-[#74218F]">
                Beta
              </span>
            </p>
          </header>

          {loading ? (
            <CardScoreRiscoSkeleton />
          ) : erro ? (
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-center text-sm text-red-600">{erro}</p>
              <div className="mt-4 flex justify-center">
                <Button text="Tentar novamente" onClick={() => void carregar()} />
              </div>
            </div>
          ) : temDados && dados ? (
            <CardScoreRisco dados={dados} />
          ) : (
            <CardScoreRiscoVazio />
          )}
        </div>
      </section>

      <section className="bg-white px-5 py-8">
        {loading ? (
          <AppLoading text="Carregando insights e riscos..." />
        ) : erro ? null : (
          <SecoesInsightsRiscos
            dados={dados}
            semQuestionario={semQuestionario}
            planosAcao={planosAcao}
          />
        )}
      </section>
    </>
  )
}
