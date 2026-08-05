'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from '@heroui/react'
import {
  Check,
  ChevronDown,
  FileStack,
  FileText,
  Funnel,
  Info,
  LayoutDashboard,
  ListChecks,
  Search,
  ThumbsUp,
  Triangle,
  X,
} from 'lucide-react'
import Image from 'next/image'
import { colors } from '@/app/colors'
import { DRE_CORES } from '@/app/(private)/exposicao/constants'
import { IconeDocumentacao, IconeExposicao, IconeMapeamento, IconePlanoAcao, IconeRelatorioTransparenciaSalarial, IconInstagram, IconLinkedIn } from '@/icons/icons'
import { maskCelularBR55 } from '@/utils/phoneMask'

const BG_SECAO = '#C2C1C2'
const APP_CHECKBOX_GREEN = '#047857'
const APP_CHECKBOX_CHECKED_ROW_BG = '#E6F2EE'

const HERO_PILLS = ['Compliance', 'Impacto R$', 'Visão 360', 'Triagem'] as const

function SolucoesHero() {
  return (
    <section
      className="flex w-full flex-col items-center justify-center px-5 py-12 text-center sm:px-6 sm:py-16 md:py-20"
      style={{ backgroundColor: colors.blueLight }}
    >
      <div className="flex flex-col items-center">
        <Avatar className="h-12 w-12 border-2 border-white bg-white sm:h-16 sm:w-16">
          <Avatar.Image src="/betaProfileMan2.png" alt="" />
          <Avatar.Fallback>S</Avatar.Fallback>
        </Avatar>
        <Image src="/logoSentiaWhite.png" alt="Sentia" width={80} height={43} className="mt-2" />
      </div>

      <h1 className="mt-6 max-w-3xl text-[36px] font-bold leading-[1.12] tracking-tight sm:text-[44px] md:text-[50px]">
        <span style={{ color: colors.black }}>Compliance trabalhista <br /> que </span>
        <span className="text-white">protege sua margem.</span>
      </h1>

      <p
        className="mt-2 max-w-2xl text-[22px] leading-[1.35]"
        style={{ color: colors.black }}
      >
        A Sentia reduz passivos trabalhistas antes <br />
        que virem multas, litígios ou afastamentos.
      </p>

      <div className="mt-8 flex flex-col items-center gap-2">
        <p className="max-w-2xl text-[12px] leading-[1.35]" style={{ color: colors.black }}>
          Veja abaixo mais em detalhe nossas soluções 👋
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {HERO_PILLS.map((label) => (
            <span
              key={label}
              className="rounded-full bg-white/75 px-3 py-1 text-[13px] font-semibold sm:text-[14px]"
              style={{ color: colors.black }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

function NivelDivider({
  titulo,
  modulo,
  totalModulos = 3,
  descricao,
}: {
  titulo: string
  modulo: number
  totalModulos?: number
  descricao: string
}) {
  return (
    <section
      className="flex w-full flex-col items-center px-5 py-18 text-center"
      style={{ backgroundColor: colors.blueDark }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <h2 className="text-[36px] font-bold leading-none text-white sm:text-[42px] md:text-[48px]">
          {titulo}
        </h2>
        <span
          className="rounded-[5px] px-3 py-1 text-[12px] font-semibold"
          style={{ backgroundColor: '#CC9BDC', color: '#74218F' }}
        >
          Módulo {modulo}/{totalModulos}
        </span>
      </div>
      <p className="mt-4 max-w-xl text-[17px] leading-[1.35] text-white sm:text-[19px] md:text-[20px]">
        {descricao}
      </p>
      <p className="mt-8 text-[14px] font-medium text-white">
        O que faz parte do módulo:
      </p>
      <span
        className="mt-2 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
        aria-hidden
      >
        <ChevronDown className="h-5 w-5 text-slate-500" strokeWidth={2.5} />
      </span>
    </section>
  )
}

function FeatureSection({
  iconSrc = '/betaProfileMan2.png',
  title,
  description,
  visual,
}: {
  iconSrc?: string
  title: ReactNode
  description: ReactNode
  visual: ReactNode
}) {
  return (
    <section className="w-full py-12 sm:py-14 md:py-16" style={{ backgroundColor: BG_SECAO }}>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-7 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)] lg:gap-10 xl:gap-12 2xl:max-w-7xl">
        <div className="min-w-0">
          <Image src={iconSrc} alt="" width={48} height={48} className="h-12 w-12" />
          <h3
            className="mt-3 text-[28px] font-bold leading-[1.1] tracking-tight sm:text-[34px] md:text-[38px]"
            style={{ color: colors.black }}
          >
            {title}
          </h3>
          <div
            className="mt-4 max-w-lg space-y-3 text-[16px] leading-[1.4] sm:text-[18px]"
            style={{ color: colors.black }}
          >
            {description}
          </div>
        </div>
        <div className="min-w-0 w-full lg:justify-self-stretch">{visual}</div>
      </div>
    </section>
  )
}

function SecaoNr1() {
  const cards = [
    {
      Icon: IconeMapeamento,
      titulo: 'Mapeamento',
      subtitulo: 'Questionários com colaboradores',
      itens: ['COPSOQ 2', 'Bases proprietárias Sentia'],
    },
    {
      Icon: Search,
      titulo: 'Identificação de Riscos',
      subtitulo: 'Metodologias comprovadas e IA',
      itens: ['Score e Resumos', 'Gráficos com IA preditiva'],
    },
    {
      Icon: IconePlanoAcao,
      titulo: 'Planos de Ação',
      subtitulo: 'Estratégias de apoio à decisão',
      itens: ['Redução de Riscos', 'Prevenção de Riscos'],
    },
    {
      Icon: IconeDocumentacao,
      titulo: 'Documentação',
      subtitulo: 'Digitalizada e pronta para auditoria',
      itens: ['Registro e atribuição das Ações', 'Pronta p/controles externos (TCU/TCE/MPT)'],
    },
  ] as const

  return (
    <section className="w-full py-12 sm:py-14 md:py-16" style={{ backgroundColor: BG_SECAO }}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-7 2xl:max-w-7xl">
        <Image src="/betaProfileManFundoBranco.png" alt="" width={48} height={48} className="h-12 w-12" />
        <h3
          className="mt-3 max-w-4xl text-[26px] font-bold leading-[1.15] sm:text-[32px] md:text-[36px]"
          style={{ color: colors.black }}
        >
          NR1: Compliance operacional, <br /> em apenas 30 dias—{' '}
          <span className="text-white">Quick Win!</span>
        </h3>
        <p
          className="mt-3 max-w-3xl text-[16px] leading-[1.4] sm:text-[18px]"
          style={{ color: colors.black }}
        >
          <span className="font-bold">Adequação completa da empresa à NR-1:</span> Mapeamento psicossocial, <br /> identificação de riscos,
          planos de ação e documentação pronta para auditoria.
        </p>
        <p className="mt-2 text-[13px] italic leading-snug text-black sm:text-[14px]">
          *Quick Win NR1 p/200 colaboradores é de ~R$910.400 em multas.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {cards.map(({ Icon, titulo, subtitulo, itens }) => (
            <article
              key={titulo}
              className="flex h-full flex-col rounded-xl bg-white px-3.5 py-3 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.12)]"
            >
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-full"
                style={{ backgroundColor: '#F5F5F5' }}
              >
                <Icon className="h-4 w-4 text-slate-700" strokeWidth={1.75} aria-hidden />
              </span>
              <p className="mt-1.5 text-[17px] font-bold leading-tight" style={{ color: colors.black }}>
                {titulo}
              </p>
              <p className="mt-0.5 text-[13px] leading-snug text-slate-600">{subtitulo}</p>
              <ul className="mt-2 space-y-1">
                {itens.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[12px] leading-snug text-slate-700">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      strokeWidth={3}
                      style={{ color: '#047857' }}
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function MockDocumentosTrabalhistas() {
  const docs = [
    {
      titulo: 'Laudo NR-1 / PGR',
      subtitulo: 'Programa de Gerenciamento de Riscos. Base legal de toda a proteção NR-1.',
      prioridade: 'ALTA' as const,
      possui: true,
    },
    {
      titulo: 'PCMSO',
      subtitulo: 'Controle médico obrigatório de todos os colaboradores (NR-7).',
      prioridade: 'ALTA' as const,
      possui: false,
    },
    {
      titulo: 'ASOs Atualizados',
      subtitulo: 'Atestados de saúde vigentes para cada colaborador ativo.',
      prioridade: 'ALTA' as const,
      possui: true,
    },
    {
      titulo: 'LTCAT',
      subtitulo: 'Laudo das condições ambientais para fins previdenciários.',
      prioridade: 'MEDIA' as const,
      possui: true,
    },
    {
      titulo: 'PPP — Perfil Profissiográfico Previdenciário',
      subtitulo: 'Histórico previdenciário individual, obrigatório na rescisão.',
      prioridade: 'MEDIA' as const,
      possui: true,
    },
    {
      titulo: 'Procedimento de CAT',
      subtitulo: 'Processo formal de comunicação de acidentes e doenças do trabalho.',
      prioridade: 'MEDIA' as const,
      possui: true,
    },
  ]

  return (
    <div className="origin-top scale-[0.92] sm:scale-95 lg:scale-[0.88] xl:scale-95">
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-5">
        <div className="flex items-start gap-2 flex-col">
          <Image src="/betaProfileMan4.png" alt="" width={48} height={48} className="h-6 w-6" />
          <p className="text-[15px]  leading-snug text-slate-900">
            <span className="font-bold">Lista dos documentos legais que protegem sua empresa de autuações, litígios e passivos
              trabalhistas.</span> Marque abaixo os que você já possui para acompanhar sua cobertura.
          </p>
        </div>

        <div className="mt-4 rounded-lg bg-white border border-[#E2E8F0] p-3">
          <div className="mb-2 flex items-center justify-between gap-3 text-[12px] font-bold text-black sm:text-[13px]">
            <span>6 de 13 documentos</span>
            <span style={{ color: '#EA580C' }}>46% de cobertura</span>
          </div>
          <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: '46%', backgroundColor: '#EA580C' }}
            />
          </div>
          <p className="mt-2 text-[8px] leading-snug text-black">
            Empresas com cobertura abaixo de 60% têm 3x mais chance de Processos Trabalhistas.
          </p>
        </div>

        <p className="mt-4 text-[12px] font-bold text-slate-800">Saúde e Segurança Ocupacional</p>

        <div className="mt-2 space-y-2">
          {docs.map((doc) => (
            <div
              key={doc.titulo}
              className="flex min-h-[58px] items-center gap-2.5 rounded-lg border px-3 py-2.5"
              style={{
                backgroundColor: doc.possui ? APP_CHECKBOX_CHECKED_ROW_BG : '#FFFFFF',
                borderColor: doc.possui ? '#C5DDD6' : '#E2E8F0',
              }}
            >
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded border"
                style={{
                  backgroundColor: doc.possui ? APP_CHECKBOX_GREEN : '#FFFFFF',
                  borderColor: doc.possui ? APP_CHECKBOX_GREEN : '#CBD5E1',
                }}
              >
                {doc.possui ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] font-bold text-black">{doc.titulo}</span>
                  <Info className="h-3 w-3 shrink-0 text-slate-400" aria-hidden />
                  <span
                    className="rounded-[3px] px-1.5 py-0.5 text-[9px] font-bold uppercase"
                    style={
                      doc.prioridade === 'ALTA'
                        ? { backgroundColor: '#FCE7F3', color: '#E21571' }
                        : { backgroundColor: '#FEF3C7', color: '#B45309' }
                    }
                  >
                    Prioridade {doc.prioridade === 'ALTA' ? 'Alta' : 'Média'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{doc.subtitulo}</p>
              </div>
              {doc.possui ? (
                <span
                  className="hidden shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[9px] font-bold uppercase sm:inline-flex"
                  style={{ backgroundColor: '#D1FAE5', color: APP_CHECKBOX_GREEN }}
                >
                  <ThumbsUp className="size-3" aria-hidden />
                  PROTEGIDO
                </span>
              ) : (
                <span
                  className="hidden shrink-0 rounded-md px-2 py-1 text-[9px] font-semibold text-white sm:inline-flex"
                  style={{ backgroundColor: colors.blueButton }}
                >
                  + CRIAR PLANO
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MockEquidadeSalarial() {
  const etapas = [
    {
      rotulo: 'Etapa 1 • até 31 agosto',
      titulo: 'Preencher questionário complementar',
      detalhe:
        'Acesse o Portal Emprega Brasil e responda o questionário sobre políticas de equidade e critérios de promoção.',
      check: 'Questionário preenchido',
      acao: 'Acessar portal emprega brasil',
      acaoAtiva: true,
    },
    {
      rotulo: 'Etapa 2 • a partir de setembro',
      titulo: 'Baixar PDF gerado pelo MTE',
      detalhe:
        'O MTE gera o PDF automaticamente com base no eSocial + questionário. Disponível para download no mesmo portal.',
      check: 'PDF baixado',
      acao: 'Fazer upload do pdf aqui',
      acaoAtiva: false,
    },
    {
      rotulo: 'Etapa 3 • até 30 setembro',
      titulo: 'Publicar nos canais da empresa',
      detalhe: 'Publique o relatório em local visível aos colaboradores da empresa.',
      check: 'Relatório publicado',
      acao: 'Registrar publicação',
      acaoAtiva: false,
    },
  ] as const

  const metricas = [
    {
      titulo: 'Gap Salarial — Gênero',
      valor: '4.6%',
      descricao: 'Mulheres ganham menos que homens',
      rodape: 'Média nacional: ±20%',
    },
    {
      titulo: 'Mulheres em liderança',
      valor: '30.8%',
      descricao: 'Nos cargos de gestão e diretoria',
      rodape: 'Meta recomendada: ≥40%',
    },
    {
      titulo: 'Gap Salarial — Raça',
      valor: '40.0%',
      descricao: 'Não-brancos ganham menos que brancos',
      rodape: 'Média nacional: ±25%',
    },
  ] as const

  const faixas = [
    {
      faixa: 'Diretoria',
      salarioH: 'R$15.000',
      salarioM: 'R$15.000',
      nH: '22',
      nM: '44',
      gap: '0.0%',
    },
    {
      faixa: 'Gestão',
      salarioH: 'R$10.500',
      salarioM: 'R$9.000',
      nH: '32',
      nM: '46',
      gap: '14.3%',
    },
    {
      faixa: 'Analista',
      salarioH: 'R$5.800',
      salarioM: 'R$5.300',
      nH: '15',
      nM: '12',
      gap: '8.6%',
    },
    {
      faixa: 'Operacional',
      salarioH: 'R$1.650',
      salarioM: 'R$1.600',
      nH: '7',
      nM: '6',
      gap: '3.0%',
    },
  ] as const

  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-3.5">
      <div className="flex flex-col items-start gap-1.5">
        <Image src="/betaProfileMan4.png" alt="" width={24} height={24} className="h-5 w-5 shrink-0" />
        <p className="text-[11px] leading-snug text-black">
          <span className="font-bold">Acompanhe os indicadores de equidade salarial da sua empresa e a conformidade com a Lei
            14.611/2023.</span> Preencha os dados abaixo — os cálculos são automáticos.
        </p>
      </div>

      <div className="mt-2.5 rounded-lg border border-[#D9D9D9] p-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="text-[13px] font-bold text-black">Ciclo do Relatório Semestral</h4>
            <span className="rounded px-1.5 py-0.5 text-[8px] font-bold uppercase text-[#1DA1F2] bg-[#D2ECFC]">
              2º Semestre 2026
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 flex-1 text-[8px] font-medium leading-snug text-black">
              O relatório oficial é gerado pelo MTE — não pela empresa (Lei 14.611/2023); Siga as 3
              etapas abaixo.
            </p>
            <span
              className="inline-flex shrink-0 rounded-md px-2 py-0.5 text-[9px] font-bold uppercase text-white"
              style={{ backgroundColor: colors.blueButton }}
            >
              CRIAR PLANO +
            </span>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          {etapas.map((etapa) => (
            <div
              key={etapa.rotulo}
              className="flex flex-col rounded-lg border border-[#D9D9D9] bg-white p-2"
            >
              <p className="text-[6px] font-bold uppercase tracking-wide text-[#999999]">
                {etapa.rotulo}
              </p>
              <p className="mt-0.5 text-[9px] font-bold leading-snug text-black">{etapa.titulo}</p>
              <p className="mt-0.5 flex-1 text-[7px] leading-snug text-slate-600">{etapa.detalhe}</p>
              <div className="mt-1.5 flex items-center gap-1">
                <span
                  className="flex h-3 w-3 items-center justify-center rounded"
                  style={{ backgroundColor: APP_CHECKBOX_GREEN }}
                >
                  <Check className="h-2 w-2 text-white" strokeWidth={3} aria-hidden />
                </span>
                <span
                  className="text-[7px] font-semibold"
                  style={{ color: APP_CHECKBOX_GREEN }}
                >
                  {etapa.check}
                </span>
              </div>
              <span
                className="mt-1.5 inline-flex items-center justify-center rounded-md border px-1.5 py-1 text-center text-[6px] font-bold uppercase leading-tight"
                style={{
                  borderColor: etapa.acaoAtiva ? colors.blueButton : '#D9D9D9',
                  color: etapa.acaoAtiva ? colors.blueButton : '#D9D9D9',
                }}
              >
                {etapa.acao}
              </span>
            </div>
          ))}
        </div>

        <div
          className="mt-2 rounded-[3px] px-2 py-1 text-center text-[7px] font-bold uppercase tracking-wide"
          style={{
            backgroundColor: DRE_CORES.blindagemBg,
            color: DRE_CORES.blindagemText,
          }}
        >
          Ciclo 2º Semestre 2026 concluído. Próximo relatório: Março 2027.
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        {metricas.map((m) => (
          <div
            key={m.titulo}
            className="flex flex-col rounded-lg border p-2"
            style={{ backgroundColor: '#DDF1FD', borderColor: '#DDF1FD' }}
          >
            <p className="text-[8px] font-bold uppercase tracking-wide text-slate-600">{m.titulo}</p>
            <p className="mt-0.5 text-[16px] font-bold leading-none text-black">{m.valor}</p>
            <p className="mt-1 text-[8px] leading-snug text-slate-700">{m.descricao}</p>
            <span
              className="mt-1.5 inline-flex w-fit rounded-[4px] px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-wide text-white"
              style={{ backgroundColor: colors.blueButton }}
            >
              {m.rodape}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 rounded-lg border border-[#D9D9D9] p-2.5">
        <h4 className="text-[12px] font-bold text-black">Salário médio por faixa de cargo</h4>
        <p className="mt-0.5 text-[10px] text-black">
          Preencha os valores mensais brutos. O gap é calculado automaticamente.
        </p>
        <div className="mt-1.5 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F5F5F5] text-[7px] font-bold uppercase tracking-wide text-[#666666]">
                <th className="px-1.5 py-1">Faixa</th>
                <th className="px-1.5 py-1">Salário médio: homens</th>
                <th className="px-1.5 py-1">Salário médio: mulheres</th>
                <th className="px-1.5 py-1">Número de homens</th>
                <th className="px-1.5 py-1">Número de mulheres</th>
                <th className="px-1.5 py-1">Gap salarial</th>
              </tr>
            </thead>
            <tbody>
              {faixas.map((f) => (
                <tr key={f.faixa} className="border-t border-[#E8E8E8] text-[9px]">
                  <td className="px-1.5 py-1 font-bold text-black">{f.faixa}</td>
                  <td className="px-1.5 py-1">
                    <span className="inline-block rounded-md border border-[#D9D9D9] bg-white px-1.5 py-0.5 text-slate-700">
                      {f.salarioH}
                    </span>
                  </td>
                  <td className="px-1.5 py-1">
                    <span className="inline-block rounded-md border border-[#D9D9D9] bg-white px-1.5 py-0.5 text-slate-700">
                      {f.salarioM}
                    </span>
                  </td>
                  <td className="px-1.5 py-1">
                    <span className="inline-block rounded-md border border-[#D9D9D9] bg-white px-1.5 py-0.5 text-slate-700">
                      {f.nH}
                    </span>
                  </td>
                  <td className="px-1.5 py-1">
                    <span className="inline-block rounded-md border border-[#D9D9D9] bg-white px-1.5 py-0.5 text-slate-700">
                      {f.nM}
                    </span>
                  </td>
                  <td className="px-1.5 py-1 font-bold text-black">{f.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-2.5 rounded-lg border border-[#D9D9D9] p-2.5">
        <h4 className="text-[12px] font-bold text-black">Gap salarial por Raça</h4>
        <p className="mt-0.5 text-[10px] leading-snug text-black">
          Exigido no relatório semestral (Lei 14.611/2023).{' '}
          <span className="italic text-[#757575]">
            *Requer que sua empresa tenha coletado autodeclaração racial dos colaboradores.
          </span>
        </p>
        <div className="mt-1.5 overflow-x-auto">
          <table className="w-full min-w-[360px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F5F5F5] text-[7px] font-bold uppercase tracking-wide text-[#666666]">
                <th className="px-1.5 py-1">Salário médio: brancos</th>
                <th className="px-1.5 py-1">Salário médio: não brancos</th>
                <th className="px-1.5 py-1">Gap salarial</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-[#E8E8E8] text-[9px]">
                <td className="px-1.5 py-1">
                  <span className="inline-block rounded-md border border-[#D9D9D9] bg-white px-1.5 py-0.5 text-slate-700">
                    R$3.500
                  </span>
                </td>
                <td className="px-1.5 py-1">
                  <span className="inline-block rounded-md border border-[#D9D9D9] bg-white px-1.5 py-0.5 text-slate-700">
                    R$2.100
                  </span>
                </td>
                <td className="px-1.5 py-1 font-bold text-black">40.0%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MockVisaoGeral() {
  const decomposicao = [
    {
      indicador: 'Multas NR-1',
      sub: 'Exposição regulatória (autuação × headcount)',
      volume: '347',
      volumeSub: 'Expostos',
      taxa: 'R$6.708 p/Colab',
      taxaSub: 'autuação máx p/colaborador',
      multiplicador: 'Portaria MTE 1.419/2024',
      multiplicadorSub: 'valor regulamentado',
      valor: 'R$1,6M',
    },
    {
      indicador: 'Litígios Trabalhistas',
      sub: 'Reclamações trabalhistas projetadas',
      volume: '42 /ano',
      volumeSub: '4 /mês',
      taxa: '12/100 Colabs',
      taxaSub: 'setor financeiro · Grau 1',
      multiplicador: 'R$ 60.000 / litígio',
      multiplicadorSub: 'condenação + custos + acordo',
      valor: 'R$2,50M',
    },
    {
      indicador: 'Afastamentos INSS',
      sub: 'Afastamentos previdenciários por saúde',
      volume: '59 /ano',
      volumeSub: '5 /mês',
      taxa: '17/100 Colabs',
      taxaSub: 'setor financeiro · Grau 1',
      multiplicador: 'R$ 8.000 / afastamento',
      multiplicadorSub: 'salário mantido + encargos + substituto',
      valor: 'R$472K',
    },
    {
      indicador: 'Absenteísmo',
      sub: 'Dias perdidos por ausências curtas',
      volume: '1.041 dias /ano',
      volumeSub: '87 dias /mês',
      taxa: '3 dias p/Colab',
      taxaSub: 'setor financeiro · Grau 1',
      multiplicador: 'R$ 400 / dia',
      multiplicadorSub: 'salário + encargos + perda produtiva',
      valor: 'R$416K',
    },
    {
      indicador: 'Turnover',
      sub: 'Desligamentos e custo de substituição',
      volume: '59 /ano',
      volumeSub: '5 /mês',
      taxa: '17% /ano',
      taxaSub: 'setor financeiro · Grau 1',
      multiplicador: 'R$ 25.000 / desligamento',
      multiplicadorSub: 'recrutamento + treinamento + curva',
      valor: 'R$1,47M',
    },
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-3.5">
      <div className="flex flex-col gap-1.5">
        <Image src="/betaProfileMan4.png" alt="" width={24} height={24} className="h-5 w-5" />
        <p className="text-[12px] font-bold leading-snug text-slate-900 sm:text-[13px]">
          Sua empresa está exposta a R$6,46M em Riscos evitáveis. A Sentia já protegeu R$1,12M desse
          valor.
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-600">
          <span>Veja abaixo a decomposição dos Custos evitados ✨</span>
          <span
            className="rounded-full px-2 py-0.5 text-[8px] font-semibold text-white"
            style={{ backgroundColor: colors.blueButton }}
          >
            21/06/2026
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-black/5">
          <p className="text-[8px] font-bold uppercase tracking-wide text-black">
            Custo evitável ESTIMADO
          </p>
          <p className="mt-1 text-[22px] font-bold leading-none tracking-tight text-slate-900">
            R$6,46M/ano
          </p>
          <p className="mt-1.5 text-[9px] leading-snug text-slate-600">
            Projeção do potencial de perda evitável para uma empresa do seu setor e porte. Soma a
            exposição regulatória NR-1 (já calculada pelo Laudo) com o impacto trabalhista estimado a
            partir de médias setoriais.
          </p>
          <div className="mt-2">
            <div className="mb-1 flex items-center justify-between gap-2 text-[9px]">
              <span className="font-semibold text-slate-700">Composição</span>
              <span className="font-bold text-slate-700">R$6,46M/ano</span>
            </div>
            <div className="flex h-8 overflow-hidden rounded-lg">
              <div
                className="flex min-w-0 flex-col justify-center px-2"
                style={{
                  flexGrow: 25,
                  backgroundColor: DRE_CORES.multaNr1Bg,
                  color: DRE_CORES.multaNr1Text,
                }}
              >
                <span className="truncate text-[8px] font-semibold">Multas NR-1</span>
                <span className="text-[10px] font-extrabold">R$1,6M/ano</span>
              </div>
              <div
                className="flex min-w-0 flex-col justify-center px-2"
                style={{
                  flexGrow: 75,
                  backgroundColor: DRE_CORES.impactoBg,
                  color: DRE_CORES.impactoText,
                }}
              >
                <span className="truncate text-[8px] font-semibold">Impacto trabalhista</span>
                <span className="text-[10px] font-extrabold">R$4,86M/ano</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-black/5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[8px] font-bold uppercase tracking-wide text-black">
              Proteção Sentia
            </p>
            <span
              className="shrink-0 rounded-[2px] px-2 py-0.5 text-[8px] font-semibold"
              style={{
                backgroundColor: DRE_CORES.blindagemBg,
                color: DRE_CORES.blindagemText,
              }}
            >
              Blindagem NR1 — 70%
            </span>
          </div>
          <p className="mt-1 text-[22px] font-bold leading-none tracking-tight text-slate-900">
            R$1,12M
          </p>
          <ul className="mt-2 space-y-1">
            {[
              'Laudo NR-1 emitido',
              'Planos de Ação ativos (mínimo 1)',
              'Comunicação aos colabs registrada',
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-[9px] text-slate-700">
                <span
                  className="flex size-3.5 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: DRE_CORES.blindagemBg,
                    color: DRE_CORES.blindagemText,
                  }}
                >
                  <Check size={8} strokeWidth={3} aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div
            className="mt-auto flex h-8 flex-col justify-center rounded-md px-2 text-[#F19C9C]"
            style={{ backgroundColor: DRE_CORES.residual }}
          >
            <p className="text-[8px] font-medium leading-tight opacity-90">Exposição residual</p>
            <p className="text-[11px] font-extrabold leading-tight">R$ 5,34M/ano</p>
          </div>
        </div>
      </div>

      <div className="mt-2.5 rounded-xl bg-white px-3 py-2.5 shadow-sm ring-1 ring-black/5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-slate-900">
              Exposição mapeada por dimensão crítica
            </p>
            <p className="mt-1 text-[9px] leading-snug text-slate-600">
              <strong className="text-slate-800">R$ 2,93M</strong> de{' '}
              <strong className="text-slate-800">R$ 5,34M</strong> de exposição residual têm
              correlação direta <br /> identificada com dimensões em risco no seu Laudo.
            </p>
          </div>
          <p className="shrink-0 text-[18px] font-bold text-slate-900">R$2,93M/ano</p>
        </div>
      </div>

      <div className="mt-2.5">
        <Image src="/betaProfileMan2.png" alt="" width={24} height={24} className="mb-1 h-5 w-5" />
        <p className="text-[12px] font-bold text-black">Decomposição da Exposição</p>
        <p className="mt-0.5 text-[9px] leading-snug text-black">
          Quebra do Custo Evitável Estimado nos quatro vetores que mais pesam na DRE de empresas <br />do
          seu setor. Cada valor é calculado como (taxa setorial × headcount) × multiplicador Sentia.
        </p>
        <p className="mt-1 flex items-center gap-1 text-[6px] leading-snug text-black">
          <Info className="mt-0.5 h-2 w-2 shrink-0" aria-hidden />
          <span>
            O indicador &quot;Multas NR-1&quot; é calculado automaticamente via Laudo; os demais
            indicadores são apresentados por estimativas setoriais.
          </span>
        </p>
        <div className="mt-1.5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="bg-[#F5F5F5] text-[6px] font-semibold uppercase tracking-wider text-[#222222]">
                <th className="px-1.5 py-1">Indicador</th>
                <th className="px-1.5 py-1">Volume est./ano</th>
                <th className="px-1.5 py-1">Taxa setorial</th>
                <th className="px-1.5 py-1">Multiplicador Sentia</th>
                <th className="px-1.5 py-1 text-right">R$ anualizado</th>
              </tr>
            </thead>
            <tbody>
              {decomposicao.map((row) => (
                <tr key={row.indicador} className="border-b border-slate-100 last:border-0">
                  <td className="px-1.5 py-1 align-top">
                    <p className="whitespace-nowrap text-[8px] font-semibold text-slate-900">
                      {row.indicador}
                    </p>
                    <p className="whitespace-nowrap text-[7px] leading-snug text-slate-400">
                      {row.sub}
                    </p>
                  </td>
                  <td className="px-1.5 py-1 align-top">
                    <p className="whitespace-nowrap text-[8px] font-semibold text-slate-900">
                      {row.volume}
                    </p>
                    <p className="whitespace-nowrap text-[7px] text-slate-400">{row.volumeSub}</p>
                  </td>
                  <td className="px-1.5 py-1 align-top">
                    <p className="whitespace-nowrap text-[8px] font-semibold text-slate-900">
                      {row.taxa}
                    </p>
                    <p className="whitespace-nowrap text-[7px] text-slate-400">{row.taxaSub}</p>
                  </td>
                  <td className="px-1.5 py-1 align-top">
                    <p className="whitespace-nowrap text-[8px] font-semibold text-slate-900">
                      {row.multiplicador}
                    </p>
                    <p className="whitespace-nowrap text-[7px] text-slate-400">
                      {row.multiplicadorSub}
                    </p>
                  </td>
                  <td className="px-1.5 py-1 align-middle text-right text-[8px] font-bold text-slate-900">
                    {row.valor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MockInsightsRiscos() {
  const alertas = [
    {
      tag: 'NÃO-CONFORMIDADE',
      ref: 'Lei 8.213/91',
      titulo: 'Cota PCD abaixo do mínimo legal',
      metricas: [
        { label: 'Valor atual', valor: '2%' },
        { label: 'Min. exigido', valor: '3%' },
        { label: 'Vagas em falta', valor: '~4' },
      ],
      destaqueLabel: 'Exposição estimada:',
      destaqueValor: 'R$ 9.600/mês enquanto não cumprida',
      descricao:
        'Empresa com 100-200 colaboradores deve manter mínimo de 3% PCDs. Cada vaga não preenchida gera multa de ~R$ 2.400/mês por colaborador faltante.',
      critico: false,
    },
    {
      tag: 'RISCO CRÍTICO',
      ref: 'Pejotização - TST',
      titulo: 'Taxa de PJ muito acima do limiar',
      metricas: [
        { label: 'Contratos PJ', valor: '72%' },
        { label: 'Limiar de Risco', valor: '30%' },
        { label: 'PJs expostos', valor: '~250' },
      ],
      destaqueLabel: 'Passivo potencial por reconhecimento:',
      destaqueValor: 'R$ 60k–180k por colaborador',
      descricao:
        'O TST tem reconhecido vínculo empregatício em casos de PJ com exclusividade, subordinação e pessoalidade. Cada reconhecimento pode gerar passivo de 12–36 meses de verbas rescisórias.',
      critico: true,
    },
  ] as const

  const insights = [
    {
      nivel: 'ELEVADO' as const,
      nome: 'DESLOCAMENTO',
      pct: '93%',
      desc: 'Deslocamento entre 1-2h por dia',
      risco: 'RISCO PSICOSSOCIAL',
      texto:
        'Deslocamento >1h é fator de risco psicossocial reconhecido. Correlaciona com absenteísmo e burnout.',
    },
    {
      nivel: 'ELEVADO' as const,
      nome: 'FAIXA ETÁRIA',
      pct: '88%',
      desc: 'Têm entre 21 a 25 anos',
      risco: 'TURNOVER',
      texto:
        'Workforce jovem tem 2x mais chance de saída voluntária em 12 meses. Custo de substituição alto.',
    },
    {
      nivel: 'BAIXO' as const,
      nome: 'FAIXA SALARIAL',
      pct: '70%',
      desc: 'Ganham entre R$3k–R$5k',
      risco: 'LITÍGIOS',
      texto:
        'Faixa salarial baixa aumenta frequência de reclamações trabalhistas. Correlaciona com insatisfação.',
    },
  ] as const

  const genero = [
    { label: 'Feminino', pct: 70 },
    { label: 'Masculino', pct: 28 },
    { label: 'Não-binário / Outro', pct: 2 },
  ]
  const raca = [
    { label: 'Branca', pct: 51 },
    { label: 'Preta', pct: 46 },
    { label: 'Parda / Indígena', pct: 3 },
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-3.5">
      <div className="flex flex-col items-start gap-1.5">
        <Image src="/betaProfileMan2.png" alt="" width={22} height={22} className="h-5 w-5 shrink-0" />
        <p className="text-[11px] leading-snug text-black">
          <span className="font-bold">
            Análise dos dados coletados nas pesquisas com colaboradores,
          </span>{' '}
          cruzados com riscos trabalhistas e regulatórios da sua empresa.
        </p>
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-0 rounded-xl border border-slate-200 bg-white">
        <div className="px-3 py-2.5 text-center">
          <p className="text-[12px] font-bold text-black">Score de Risco</p>
          <p className="mt-1 text-[32px] font-bold leading-none tracking-tight text-black">58/100</p>
          <p className="mt-2 text-left text-[7px] leading-snug text-black">
            O Score de Risco é calculado com base nos indicadores previamente coletados dos seus
            Colaboradores bem como não-conformidades regulatórias da sua empresa.
          </p>
        </div>
        <div className="px-3 py-2.5 text-center">
          <p className="text-[12px] font-bold" style={{ color: '#EA580C' }}>
            Exposição: Moderada
          </p>
          <div className="mt-1.5 flex justify-center gap-5">
            <div>
              <p className="text-[7px] font-bold text-black">Alertas regulatórios:</p>
              <p className="mt-0.5 text-[26px] font-bold leading-none text-black">2</p>
            </div>
            <div>
              <p className="text-[7px] font-bold text-black">Riscos elevados:</p>
              <p className="mt-0.5 text-[26px] font-bold leading-none text-black">3</p>
            </div>
          </div>
          <p className="mt-2 text-left text-[7px] leading-snug text-black">
            Sua empresa tem 2 não-conformidades regulatórias ativas, taxa de PJ acima do limiar de
            risco jurídico e 10% dos colaboradores em estado emocional crítico.
          </p>
        </div>
        <div
          aria-hidden
          className="absolute top-3 bottom-3 left-1/2 w-px -translate-x-1/2 bg-slate-200"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold text-black">
          Alertas regulatórios — Ação imediata <span aria-hidden>⚠️</span>
        </p>
        <span
          className="inline-flex shrink-0 rounded-md px-2 py-0.5 text-[8px] font-bold uppercase text-white"
          style={{ backgroundColor: colors.blueButton }}
        >
          CRIAR PLANO +
        </span>
      </div>
      <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {alertas.map((alerta) => (
          <div
            key={alerta.titulo}
            className="rounded-md border p-3"
            style={{
              borderColor: '#E3E3E3',
              backgroundColor: alerta.critico ? '#FBDCEA' : '#FFFFFF',
            }}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="rounded px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wide"
                style={
                  alerta.critico
                    ? { backgroundColor: 'white', color: '#E21571' }
                    : { backgroundColor: '#FCE7F3', color: '#E21571' }
                }
              >
                {alerta.tag}
              </span>
              <span className="text-[7px] text-black">{alerta.ref}</span>
            </div>
            <p className="mt-1 text-[11px] font-bold leading-snug text-slate-900">{alerta.titulo}</p>
            <div className="mt-1.5 grid grid-cols-3 gap-1">
              {alerta.metricas.map((m) => (
                <div key={m.label} className="min-w-0">
                  <p className="text-[7px] text-black">{m.label}</p>
                  <p className="text-[13px] font-bold leading-none text-slate-900">{m.valor}</p>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[7px] text-black">{alerta.destaqueLabel}</p>
            <p className="text-[10px] font-bold leading-snug text-[#E21571]">{alerta.destaqueValor}</p>
            <p className="mt-0.5 text-[7px] leading-snug text-black">{alerta.descricao}</p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] font-bold text-slate-900">Insights com risco associado</p>
      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
        {insights.map((item) => {
          const elevado = item.nivel === 'ELEVADO'
          return (
            <div
              key={item.nome}
              className="flex flex-col rounded-md border bg-white p-2"
              style={{ borderColor: '#E3E3E3' }}
            >
              <div className="flex items-center gap-1">
                <span
                  className="shrink-0 rounded px-1 py-0.5 text-[7px] font-bold uppercase tracking-wide"
                  style={{
                    backgroundColor: elevado ? '#FFEDD5' : '#E4FBF0',
                    color: elevado ? '#EA580C' : '#16A34A',
                  }}
                >
                  {item.nivel}
                </span>
                <span className="truncate text-[7px] font-bold uppercase tracking-wide text-black">
                  {item.nome}
                </span>
              </div>
              <p className="mt-1.5 text-[22px] font-bold leading-none text-black">{item.pct}</p>
              <p className="mt-1 text-[7px] leading-snug text-black">{item.desc}</p>
              <div
                className="mt-auto flex min-h-[3.25rem] flex-col rounded-md px-1.5 py-1.5"
                style={{ backgroundColor: elevado ? '#FFEDD5' : '#EBEBEB' }}
              >
                <p
                  className="text-[7px] font-bold uppercase tracking-wide"
                  style={{ color: elevado ? '#EA580C' : '#000000' }}
                >
                  {item.risco}
                </p>
                <p className="mt-0.5 text-[7px] leading-snug text-black">{item.texto}</p>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-3 text-[11px] font-bold text-slate-900">Diversidade &amp; Inclusão</p>
      <div className="mt-1.5 grid grid-cols-1 items-stretch gap-1.5 sm:grid-cols-3">
        <div className="flex h-full flex-col rounded-md border bg-white p-2" style={{ borderColor: '#E3E3E3' }}>
          <p className="text-[10px] font-bold text-black">Gênero</p>
          <div className="mt-2 flex-1 space-y-2">
            {genero.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-[8px] text-black">
                  <span>{item.label}</span>
                  <span className="font-bold tabular-nums">{item.pct}%</span>
                </div>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-[2px] bg-[#E8E8E8]">
                  <div
                    className="h-full rounded-[2px]"
                    style={{ width: `${item.pct}%`, backgroundColor: '#21798F' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex min-h-[2rem] items-center rounded-md bg-[#D1E9F6] px-1.5 py-1.5 text-[7px] leading-snug text-[#1D4ED8]">
            Média nacional Brasil (IBGE 2024): 44% feminino · 56% masculino
          </div>
        </div>

        <div className="flex h-full flex-col rounded-md border bg-white p-2" style={{ borderColor: '#E3E3E3' }}>
          <p className="text-[10px] font-bold text-black">Raça / Etnia</p>
          <div className="mt-2 flex-1 space-y-2">
            {raca.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-[8px] text-black">
                  <span>{item.label}</span>
                  <span className="font-bold tabular-nums">{item.pct}%</span>
                </div>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-[2px] bg-[#E8E8E8]">
                  <div
                    className="h-full rounded-[2px]"
                    style={{ width: `${item.pct}%`, backgroundColor: colors.blueDark }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex min-h-[2rem] items-center rounded-md bg-[#D1E9F6] px-1.5 py-1.5 text-[7px] leading-snug text-[#1D4ED8]">
            Média Nacional Brasil (IBGE 2024): 43% branca · 10% preta · 47% parda/indígena/outra
          </div>
        </div>

        <div className="flex h-full flex-col rounded-md border bg-white p-2" style={{ borderColor: '#E3E3E3' }}>
          <p className="text-[10px] font-bold text-black">PCD - Cota Legal</p>
          <div className="mt-2 flex-1">
            <div className="grid grid-cols-3 gap-1">
              {[
                { label: 'Valor atual', valor: '2%' },
                { label: 'Min. exigido', valor: '3%' },
                { label: 'Vagas em falta', valor: '~4' },
              ].map((m) => (
                <div key={m.label} className="min-w-0">
                  <p className="text-[7px] text-black">{m.label}</p>
                  <p className="mt-0.5 text-[14px] font-bold leading-none text-black">{m.valor}</p>
                </div>
              ))}
            </div>
            <div className="mt-2">
              <div className="flex items-center justify-between text-[8px] text-black">
                <span>Cota preenchida</span>
                <span className="font-bold tabular-nums">67%</span>
              </div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-[2px] bg-[#E8E8E8]">
                <div className="h-full rounded-[2px] bg-[#74218F]" style={{ width: '67%' }} />
              </div>
            </div>
          </div>
          <div className="mt-2 flex min-h-[2rem] items-center rounded-md bg-[#D1E9F6] px-1.5 py-1.5 text-[7px] leading-snug text-[#1D4ED8]">
            Média nacional Brasil (RAIS 2024): ~1% PCDs declarados · cota legal mínima: 2%
          </div>
        </div>
      </div>
    </div>
  )
}

function MockPainelGeral() {
  const kpis = [
    { label: 'Total de ações', valor: '24' },
    { label: 'Concluídas', valor: '11' },
    { label: 'Sem responsável', valor: '3' },
    { label: 'Progresso', valor: '46%' },
  ]
  const acoes = [
    { acao: 'Emitir Laudo NR-1', area: 'NR-1', status: 'CONCLUIDA' as const },
    { acao: 'Atualizar PCMSO', area: 'Doc. Trab.', status: 'EM_CURSO' as const },
    { acao: 'Relatório semestral', area: 'Trans. Sal.', status: 'ATRASADA' as const },
    { acao: 'Plano turnover', area: 'Insights', status: 'NAO_INICIADO' as const },
  ]

  const badge = (status: (typeof acoes)[number]['status']) => {
    if (status === 'ATRASADA') return 'bg-[#FFEDD5] text-[#EA580C]'
    if (status === 'EM_CURSO') return 'bg-[#D2ECFC] text-[#1DA1F2]'
    if (status === 'CONCLUIDA') return 'bg-[#A7F3D0] text-[#047857]'
    return 'bg-[#F5F5F5] text-slate-500'
  }

  const label = (status: (typeof acoes)[number]['status']) => {
    if (status === 'ATRASADA') return 'ATRASADO'
    if (status === 'EM_CURSO') return 'EM CURSO'
    if (status === 'CONCLUIDA') return 'CONCLUÍDO'
    return 'NÃO INICIADO'
  }

  return (
    <div className="origin-top scale-[0.92] sm:scale-95 lg:scale-[0.88] xl:scale-95">
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <LayoutDashboard className="h-4 w-4 text-slate-500" aria-hidden />
          <p className="text-[13px] font-bold text-black">Painel Geral de controle</p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
              <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                {kpi.label}
              </p>
              <p className="mt-1 text-[22px] font-bold leading-none text-black">{kpi.valor}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-slate-500">
          Principais ações — Compliance & Riscos
        </p>
        <div className="mt-2 space-y-1.5">
          {acoes.map((item) => (
            <div
              key={item.acao}
              className="flex items-center gap-2 rounded-lg border border-slate-100 px-2.5 py-2"
            >
              <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-black">
                {item.acao}
              </span>
              <span className="hidden shrink-0 rounded bg-[#F4F4F4] px-2 py-1 text-[9px] font-semibold uppercase text-black sm:inline">
                {item.area}
              </span>
              <span
                className={`inline-flex shrink-0 items-center justify-center rounded px-2 py-1 text-[9px] font-bold uppercase ${badge(item.status)}`}
              >
                {label(item.status)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MockPlanoAcao() {
  const rows = [
    { acao: 'Adequar PGR às dimensões críticas', responsavel: 'Ana Souza', status: 'CONCLUIDA' },
    { acao: 'Protocolar PCMSO atualizado', responsavel: 'Carlos Lima', status: 'EM_CURSO' },
    { acao: 'Comunicar colaboradores — NR-1', responsavel: 'Marina Reis', status: 'EM_CURSO' },
    { acao: 'Corrigir gap salarial Diretoria', responsavel: 'Joel Lopes', status: 'ATRASADA' },
    { acao: 'Abrir vagas PCD (cota legal)', responsavel: 'RH Central', status: 'NAO_INICIADO' },
  ] as const

  const badge = (status: (typeof rows)[number]['status']) => {
    if (status === 'ATRASADA') return 'bg-[#FFEDD5] text-[#EA580C]'
    if (status === 'EM_CURSO') return 'bg-[#D2ECFC] text-[#1DA1F2]'
    if (status === 'CONCLUIDA') return 'bg-[#A7F3D0] text-[#047857]'
    return 'bg-[#F5F5F5] text-slate-500'
  }

  const label = (status: (typeof rows)[number]['status']) => {
    if (status === 'ATRASADA') return 'Atrasado'
    if (status === 'EM_CURSO') return 'Em curso'
    if (status === 'CONCLUIDA') return 'Concluído'
    return 'Não iniciado'
  }

  return (
    <div className="origin-top scale-[0.92] sm:scale-95 lg:scale-[0.88] xl:scale-95">
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-slate-500" aria-hidden />
          <p className="text-[13px] font-bold text-black">Plano de ação</p>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#E8E8E8]">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F5F5F5] text-[9px] font-bold uppercase tracking-wide text-[#666666]">
                <th className="px-2.5 py-2">Ação</th>
                <th className="hidden px-2.5 py-2 sm:table-cell">Responsável</th>
                <th className="px-2.5 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.acao} className="border-t border-[#E8E8E8]">
                  <td className="px-2.5 py-2.5 text-[11px] font-semibold text-black">{row.acao}</td>
                  <td className="hidden px-2.5 py-2.5 text-[11px] text-slate-600 sm:table-cell">
                    {row.responsavel}
                  </td>
                  <td className="px-2.5 py-2.5 text-right">
                    <span
                      className={`inline-flex rounded px-2 py-1 text-[9px] font-bold uppercase ${badge(row.status)}`}
                    >
                      {label(row.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MockTriagem() {
  const arquivos = [
    { nome: 'holerite_jan_2026.pdf', status: 'ok' as const },
    { nome: 'folha_fev_2026.xlsx', status: 'ok' as const },
    { nome: 'afastamentos_q1.csv', status: 'processando' as const },
    { nome: 'pcd_quadro.pdf', status: 'erro' as const },
    { nome: 'turnover_2025.xlsx', status: 'fila' as const },
  ]

  return (
    <div className="origin-top scale-[0.92] sm:scale-95 lg:scale-[0.88] xl:scale-95">
      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)] sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <Funnel className="h-4 w-4 text-slate-500" aria-hidden />
          <p className="text-[13px] font-bold text-black">Triagem inteligente</p>
        </div>

        <div
          className="mb-3 rounded-lg px-3 py-2 text-[11px] font-semibold"
          style={{ backgroundColor: '#DDF1FD', color: colors.blueDark }}
        >
          Motor OCR + cruzamento de dados — redução de ~80% na análise manual
        </div>

        <div className="space-y-2">
          {arquivos.map((arquivo) => (
            <div
              key={arquivo.nome}
              className="flex items-center gap-2.5 rounded-lg border border-slate-100 px-3 py-2.5"
            >
              <FileText className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-black">
                {arquivo.nome}
              </span>
              {arquivo.status === 'ok' ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  Validado
                </span>
              ) : null}
              {arquivo.status === 'processando' ? (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                  style={{ backgroundColor: colors.blueButton }}
                >
                  Processando
                </span>
              ) : null}
              {arquivo.status === 'erro' ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600">
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                  Revisar
                </span>
              ) : null}
              {arquivo.status === 'fila' ? (
                <span className="text-[10px] font-semibold text-slate-400">Na fila</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SecaoContatoFinal() {
  const [celular, setCelular] = useState('')
  const [enviado, setEnviado] = useState(false)
  const formRef = useRef<HTMLFormElement | null>(null)

  useEffect(() => {
    if (!enviado) return
    const t = window.setTimeout(() => setEnviado(false), 4000)
    return () => window.clearTimeout(t)
  }, [enviado])

  return (
    <section
      id="solucoes-contato-final"
      className="w-full bg-[#222222] px-5 py-12 text-white sm:px-7 md:py-16"
    >
      <div className="mx-auto w-full max-w-5xl">
        <h3 className="text-center text-[32px] font-extrabold leading-tight sm:text-[40px]">
          Quer reduzir passivos trabalhistas?
        </h3>
        <p className="mt-2 text-center text-[16px] sm:text-[18px]" style={{ color: '#D1D5DB' }}>
          Conte-nos um pouco mais sobre você e entramos em contato em até 1 dia útil.
        </p>

        <form
          ref={formRef}
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault()
            setEnviado(true)
            formRef.current?.reset()
            setCelular('')
          }}
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
            <label className="text-xs font-semibold">
              Nome
              <input
                type="text"
                name="nome"
                required
                placeholder="Nome"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              E-mail
              <input
                type="email"
                name="email"
                required
                placeholder="E-mail"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              Empresa
              <input
                type="text"
                name="empresa"
                required
                placeholder="Empresa"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              Cargo
              <input
                type="text"
                name="cargo"
                placeholder="Cargo"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              Telefone
              <input
                type="text"
                name="telefone"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+55 (11) 99999-9999"
                value={celular}
                onChange={(event) => setCelular(maskCelularBR55(event.target.value))}
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="mt-4 h-11 w-full rounded-[8px] text-[18px] font-bold text-black transition-opacity hover:opacity-90"
            style={{ backgroundColor: colors.blueLight }}
          >
            {enviado ? 'Enviado! Em breve falamos com você :)' : 'Quero falar com a Sentia'}
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <Image
            src="/logoSentiaWhite.png"
            alt="Sentia"
            width={90}
            height={40}
            className="opacity-90"
          />
          <div className="flex justify-center gap-4">
            <a
              href="https://www.instagram.com/sentia.health/"
              target="_blank"
              rel="noreferrer"
              className="text-white"
              aria-label="Instagram"
            >
              <IconInstagram className="h-[34px] w-[34px]" />
            </a>
            <a
              href="https://www.linkedin.com/company/wearesentia"
              target="_blank"
              rel="noreferrer"
              className="text-white"
              aria-label="LinkedIn"
            >
              <IconLinkedIn className="h-[34px] w-[34px]" />
            </a>
          </div>
        </div>

        <p className="mt-6 text-center text-sm" style={{ color: '#E5E7EB' }}>
          Copyright ©{new Date().getFullYear()} Sentia | CNPJ 62.883.126/0001-09
        </p>
        <p className="mt-1 text-center text-[14px]" style={{ color: '#9CA3AF' }}>
          Feito com muito carinho pelo time da Sentia no{' '}
          <img src="/brasil.svg" alt="" className="inline-block h-[16px] w-[16px]" />
        </p>
      </div>
    </section>
  )
}

export default function SectionSolucoes() {
  return (
    <div className="relative z-10 min-w-0 w-full self-stretch">
      <div className="ml-[calc(50%-50vw)] w-screen max-w-[100vw]">
        <SolucoesHero />

        <NivelDivider
          titulo="Compliance"
          modulo={1}
          descricao="Módulo de adequação da empresa com automações e monitoramento contínuo para proteção judicial."
        />
        <SecaoNr1 />
        <FeatureSection
          title="Documentos Trabalhistas:"
          iconSrc="/betaProfileManFundoBranco.png"
          description={
            <>
              <p>
                <span className="font-bold">Lista dos documentos legais que protegem sua empresa</span> de autuações, litígios e
                passivos trabalhistas.
              </p>
              <p>
                Análise da cobertura e criação de planos de ação para a empresa ficar mais protegida
                e no controle em casos de ação legal.
              </p>
            </>
          }
          visual={<MockDocumentosTrabalhistas />}
        />
        <FeatureSection
          iconSrc="/betaProfileManFundoBranco.png"
          title={
            <>
              Equidade Salarial
              <br /> e Cota PCDs:
            </>
          }
          description={
            <>
              <p>
                Acompanhe os indicadores de <strong>Cota PCDs</strong> e{' '}
                <strong>equidade salarial</strong> e veja onde sua empresa se enquadra no panorama
                nacional em (1) Gap Salarial por Gênero, (2) % de Mulheres em liderança e (3) Gap
                Salarial por Raça.
              </p>
              <p>
                Acompanhe também os Ciclos dos Relatórios Semestrais através do{' '}
                <strong>Histórico de Relatórios</strong>.
              </p>
            </>
          }
          visual={<MockEquidadeSalarial />}
        />

        <NivelDivider
          titulo="Impacto na folha"
          modulo={2}
          descricao="Acompanhamento de dados reais do negócio com detalhamento de cada aspecto por segmentação, traduzido sempre o impacto na folha — em R$."
        />
        <FeatureSection
          iconSrc="/betaProfileManFundoBranco.png"
          title="Visão Geral:"
          description={
            <>
              <p>
                Painel demonstrativo dos{' '}
                <strong>maiores fatores potenciais de impacto na sua folha</strong>. Siga em detalhe
                a decomposição por exposição (Multas NR-1, Litígios Trabalhistas, Absenteísmo / INSS
                e Turnover) além da <strong>identificação de origem dos riscos</strong>.
              </p>
              <p>
                Acompanhe também qual a exposição em Riscos evitáveis e quanto a Sentia já protegeu,{' '}
                <strong>tudo em reais </strong>(R$).
              </p>
            </>
          }
          visual={<MockVisaoGeral />}
        />
        <FeatureSection
          iconSrc="/betaProfileManFundoBranco.png"
          title="Insights e Riscos:"
          description={
            <>
              <p className='m-0'>
                Painel completo e mais detalhado que provê o <strong>Score do Risco</strong> da sua
                empresa dividindo em <strong>Alertas Regulatórios</strong> e{' '}
                <strong>Riscos Elevados</strong>.
              </p>
              <p>Exibe ainda na granularidade:</p>
              <ul className="list-disc space-y-0.5 pl-5">
                <li>Alertas regulatórios de ação imediata</li>
                <li>Insights com risco associado</li>
                <li>Painel de Diversidade &amp; Inclusão</li>
                <li>Gestão emocional dos Colaboradores</li>
                <li>Distribuição por recortes</li>
              </ul>
            </>
          }
          visual={<MockInsightsRiscos />}
        />

        <NivelDivider
          titulo="Gerenciamento 360"
          modulo={3}
          descricao="Controle total e visibilidade centralizada de todos os processos e fluxos de compliance."
        />
        <FeatureSection
          title="Painel Geral de Controle:"
          description={
            <>
              <p>
                Visão macro da performance de compliance com <strong>KPIs</strong>, status das ações e
                acompanhamento em tempo real.
              </p>
              <p>
                Centralize NR-1, documentos, transparência salarial e insights em um único painel
                operacional.
              </p>
            </>
          }
          visual={<MockPainelGeral />}
        />
        <FeatureSection
          iconSrc="/betaProfileMan6.png"
          title="Plano de ação:"
          description={
            <>
              <p>
                Atribua responsabilidade, defina prazos e acompanhe o progresso de cada ação de
                mitigação.
              </p>
              <p>
                Do diagnóstico à execução: transforme achados em <strong>tarefas rastreáveis</strong>{' '}
                com status claros para o time.
              </p>
            </>
          }
          visual={<MockPlanoAcao />}
        />

        <FeatureSection
          title="Triagem:"
          description={
            <>
              <p>
                Reduza em até <strong>80% a análise manual</strong> com motor OCR e cruzamento
                automático de dados da folha, afastamentos e documentos.
              </p>
              <p>
                Arquivos entram, a Sentia valida e destaca o que precisa de revisão humana — mais
                velocidade, menos passivo.
              </p>
            </>
          }
          visual={<MockTriagem />}
        />

        <SecaoContatoFinal />
      </div>
    </div>
  )
}
