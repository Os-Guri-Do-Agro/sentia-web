'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { colors } from '@/app/colors'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import { IconeCheckCertificadoAzul, IconeCheckCertificadoCinza, IconeUser } from '@/icons/icons'
import type {
  ApiSuccess,
  TreinamentoListItem,
  TreinamentoVisaoGeral,
} from '@/types/api/treinamento'
import {
  corGerentePorIndice,
  formatarDataBr,
  iniciaisDeNome,
  statusApiParaUi,
  unwrapApiData,
  type StatusTreinamentoUi,
} from './treinamentosUtils'

type AbaTreinamentos = 'visao-geral' | 'meus-treinamentos'

const ABAS: { id: AbaTreinamentos; label: string }[] = [
  { id: 'visao-geral', label: 'Visão Geral' },
  { id: 'meus-treinamentos', label: 'Meus treinamentos' },
]

const STATUS_LABEL: Record<StatusTreinamentoUi, string> = {
  concluido: 'Concluído',
  em_curso: 'Em curso',
  nao_iniciado: 'Não iniciado',
}

const STATUS_STYLE: Record<StatusTreinamentoUi, { bg: string; color: string }> = {
  concluido: { bg: '#E4FBF0', color: '#047857' },
  em_curso: { bg: '#D2ECFC', color: '#1DA1F2' },
  nao_iniciado: { bg: '#F5F5F5', color: '#CCCCCC' },
}

const CARD_STATUS_LABEL: Record<StatusTreinamentoUi, string> = {
  concluido: 'Ver certificado',
  em_curso: 'Em progresso',
  nao_iniciado: 'Não iniciado',
}

type GerenteBadge = {
  iniciais: string
  corBg: string
  corTexto: string
}

function StatusBadge({ status }: { status: StatusTreinamentoUi }) {
  const style = STATUS_STYLE[status]
  return (
    <span
      className="inline-flex w-[6.5rem] items-center justify-center rounded-[6px] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}

function GerentesCell({
  gerentes,
  total,
}: {
  gerentes: GerenteBadge[]
  total: number
}) {
  if (gerentes.length === 0 && total === 0) {
    return (
      <span
        className="inline-flex size-8 items-center justify-center rounded-full"
        style={{ backgroundColor: '#F5F5F5', color: colors.grayMuted }}
        aria-label="Nenhum gerente"
      >
        <IconeUser className="size-4" aria-hidden />
      </span>
    )
  }

  const maxVisiveis = 4
  const visiveis = gerentes.slice(0, maxVisiveis)
  const excedentes = Math.max(0, total - maxVisiveis, gerentes.length - maxVisiveis)
  const totalBadges = visiveis.length + (excedentes > 0 ? 1 : 0)

  return (
    <div className="flex items-center" aria-label={`${total || gerentes.length} gerentes`}>
      {visiveis.map((g, i) => (
        <span
          key={`${g.iniciais}-${i}`}
          className="inline-flex size-8 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white"
          style={{
            backgroundColor: g.corBg,
            color: g.corTexto,
            marginLeft: i === 0 ? 0 : -8,
            zIndex: totalBadges - i,
          }}
          title={g.iniciais}
        >
          {g.iniciais}
        </span>
      ))}
      {excedentes > 0 ? (
        <span
          className="inline-flex size-8 items-center justify-center rounded-full text-[12px] font-bold ring-2 ring-white"
          style={{
            backgroundColor: '#E0E7FF',
            color: '#3A4A8A',
            marginLeft: -8,
            zIndex: 0,
          }}
          title={`+${excedentes} gerentes`}
          aria-label={`Mais ${excedentes} gerentes`}
        >
          +
        </span>
      ) : null}
    </div>
  )
}

function CertificadosCell({
  emitidos,
  total,
}: {
  emitidos: number
  total: number
}) {
  const vazio = emitidos === 0
  const Icone = vazio ? IconeCheckCertificadoCinza : IconeCheckCertificadoAzul
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm" style={{ color: colors.grayText }}>
        {emitidos}/{total} Certificados
      </span>
      <Icone className="size-6 shrink-0" aria-hidden />
    </div>
  )
}

function MeuTreinamentoCard({
  item,
  onOpen,
  onCertificado,
}: {
  item: TreinamentoListItem
  onOpen: () => void
  onCertificado: () => void
}) {
  const status = statusApiParaUi(item.progresso.status)
  const concluido = status === 'concluido'
  const emCurso = status === 'em_curso'
  const IconeStatus = concluido ? IconeCheckCertificadoAzul : IconeCheckCertificadoCinza

  const ctaStyle = concluido
    ? { backgroundColor: colors.blueButton, color: colors.white }
    : emCurso
      ? { backgroundColor: colors.black, color: colors.white }
      : { backgroundColor: '#F5F5F5', color: colors.black }

  const ctaLabel = concluido ? 'Certificado' : emCurso ? 'Continuar' : 'Iniciar agora'

  return (
    <button
      type="button"
      onClick={concluido ? onCertificado : onOpen}
      className="flex h-full w-full cursor-pointer flex-col rounded-[12px] border border-neutral-200 bg-white py-4 px-3 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-50"
    >
      <p
        className="text-[11px] font-bold uppercase tracking-wide"
        style={{ color: colors.grayMuted }}
      >
        Treinamento ativo
      </p>
      <h3 className="mt-3 text-[17px] font-bold leading-snug text-black">{item.titulo}</h3>
      <p className="mt-2 flex-1 text-[13px] leading-[1.3] text-[#111111]">
        {item.descricao}
      </p>
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <IconeStatus className="size-6 shrink-0" aria-hidden />
          <span
            className="truncate text-sm font-medium"
            style={{ color: concluido ? colors.blueButton : colors.black }}
          >
            {CARD_STATUS_LABEL[status]}
          </span>
        </div>
        <span
          className="shrink-0 rounded-[8px] px-3 py-2 text-[11px] font-bold uppercase tracking-wide"
          style={ctaStyle}
        >
          {ctaLabel}
        </span>
      </div>
    </button>
  )
}

function AbasNav({
  aba,
  onChange,
}: {
  aba: AbaTreinamentos
  onChange: (id: AbaTreinamentos) => void
}) {
  return (
    <nav className="mb-8 flex flex-wrap gap-2" aria-label="Seções de treinamentos">
      {ABAS.map((item) => {
        const ativa = aba === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-current={ativa ? 'page' : undefined}
            className="cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
            style={
              ativa
                ? { backgroundColor: colors.black, color: colors.white }
                : {
                  backgroundColor: colors.white,
                  color: colors.black,
                  border: `1px solid ${colors.grayLight}`,
                }
            }
          >
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}

export default function TreinamentosPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm" style={{ color: colors.grayMuted }}>
          Carregando…
        </div>
      }
    >
      <TreinamentosPageInner />
    </Suspense>
  )
}

function TreinamentosPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const abaParam = searchParams.get('aba')
  const [aba, setAba] = useState<AbaTreinamentos>(
    abaParam === 'meus-treinamentos' ? 'meus-treinamentos' : 'visao-geral',
  )
  const [visaoGeral, setVisaoGeral] = useState<TreinamentoVisaoGeral | null>(null)
  const [meus, setMeus] = useState<TreinamentoListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  const trocarAba = useCallback(
    (id: AbaTreinamentos) => {
      setAba(id)
      const qs = id === 'meus-treinamentos' ? '?aba=meus-treinamentos' : ''
      router.replace(`/treinamentos${qs}`, { scroll: false })
    },
    [router],
  )

  useEffect(() => {
    if (abaParam === 'meus-treinamentos' || abaParam === 'visao-geral') {
      setAba(abaParam)
    }
  }, [abaParam])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setErro(null)
      try {
        if (aba === 'visao-geral') {
          const raw = await nextClient<TreinamentoVisaoGeral | ApiSuccess<TreinamentoVisaoGeral>>(
            '/api/treinamento/visao-geral',
          )
          if (!cancelled) setVisaoGeral(unwrapApiData(raw))
        } else {
          const raw = await nextClient<TreinamentoListItem[] | ApiSuccess<TreinamentoListItem[]>>(
            '/api/treinamento',
          )
          if (!cancelled) setMeus(unwrapApiData(raw))
        }
      } catch (e) {
        if (!cancelled) {
          setErro(
            e instanceof NextClientError
              ? e.message
              : 'Não foi possível carregar os treinamentos.',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [aba])

  async function abrirCertificado(id: string) {
    router.push(`/treinamentos/${encodeURIComponent(id)}/certificado`)
  }

  if (aba === 'meus-treinamentos') {
    return (
      <div className="min-h-full w-full bg-white">
        <section className="w-full px-6 pb-10 pt-6 sm:px-10">
          <div className="mx-auto w-full max-w-[1200px]">
            <AbasNav aba={aba} onChange={trocarAba} />

            <div className="mb-8">
              <div className="mb-3">
                <Image
                  src="/betaProfileMan2.png"
                  alt=""
                  width={46}
                  height={46}
                  className="shrink-0 object-contain"
                />
              </div>
              <h1 className="text-[28px] font-bold leading-tight text-black sm:text-[32px]">
                Meus treinamentos
              </h1>
            </div>

            {loading ? (
              <p className="text-sm" style={{ color: colors.grayMuted }}>
                Carregando treinamentos…
              </p>
            ) : erro ? (
              <p className="text-sm text-red-600">{erro}</p>
            ) : meus.length === 0 ? (
              <p className="text-sm" style={{ color: colors.grayMuted }}>
                Nenhum treinamento disponível no momento.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {meus.map((item) => (
                  <MeuTreinamentoCard
                    key={item.id}
                    item={item}
                    onOpen={() => router.push(`/treinamentos/${encodeURIComponent(item.id)}`)}
                    onCertificado={() => void abrirCertificado(item.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-full w-full">
      <section
        className="w-full px-6 pb-8 pt-6 sm:px-10"
        style={{ backgroundColor: colors.grayBackground }}
      >
        <div className="mx-auto w-full max-w-[1200px]">
          <AbasNav aba={aba} onChange={trocarAba} />

          <div className="mb-8">
            <div className="mb-3">
              <Image
                src="/betaProfileMan2.png"
                alt=""
                width={46}
                height={46}
                className="shrink-0 object-contain"
              />
            </div>
            <h1 className="text-[28px] font-bold leading-tight text-white sm:text-[32px]">
              Treinamentos para lideranças conforme NR-1 e legislação vigente.
            </h1>
            <p className="mt-3 text-[16px] leading-snug text-white/85 sm:text-[18px]">
              Saúde mental, prevenção de assédio e riscos psicossociais.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <article className="rounded-[8px] bg-white px-4 py-4">
              <p
                className="text-[13px] font-bold uppercase tracking-wide"
                style={{ color: colors.black }}
              >
                Treinamentos ativos
              </p>
              <p className="mt-1 text-lg font-bold text-black">
                <span className="text-[40px] leading-none">
                  {visaoGeral?.treinamentosAtivos ?? '—'}
                </span>{' '}
                Treinamentos
              </p>
            </article>
            <article className="rounded-[8px] bg-white px-4 py-4">
              <p
                className="text-[13px] font-bold uppercase tracking-wide"
                style={{ color: colors.black }}
              >
                Gerentes capacitados
              </p>
              <p className="mt-1 text-lg font-bold text-black">
                <span className="text-[40px] leading-none">
                  {visaoGeral?.gerentesCapacitados ?? '—'}
                </span>{' '}
                Gerentes
              </p>
            </article>
            <article className="rounded-[8px] bg-white px-4 py-4">
              <p
                className="text-[13px] font-bold uppercase tracking-wide"
                style={{ color: colors.black }}
              >
                Certificações
              </p>
              <p className="mt-1 text-lg font-bold text-black">
                <span className="text-[40px] leading-none">
                  {visaoGeral?.certificadosEmitidos ?? '—'}
                </span>{' '}
                Certificados emitidos
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="w-full bg-white px-6 py-8 sm:px-10">
        <div className="mx-auto w-full max-w-[1200px]">
          <h2 className="mb-5 text-[20px] font-bold text-black">Treinamentos ativos</h2>

          {loading ? (
            <p className="text-sm" style={{ color: colors.grayMuted }}>
              Carregando…
            </p>
          ) : erro ? (
            <p className="text-sm text-red-600">{erro}</p>
          ) : (
            <div className="overflow-x-auto rounded-[12px] border border-neutral-200 px-4 py-1 sm:px-5">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-neutral-200">
                    <th className="py-4 pr-4 text-[11px] font-bold uppercase tracking-wide text-black">
                      Treinamento
                    </th>
                    <th className="py-4 pr-4 text-[11px] font-bold uppercase tracking-wide text-black">
                      Gerentes
                    </th>
                    <th className="py-4 pr-4 text-[11px] font-bold uppercase tracking-wide text-black">
                      Status
                    </th>
                    <th className="py-4 pr-4 text-[11px] font-bold uppercase tracking-wide text-black">
                      Último acesso
                    </th>
                    <th className="py-4 text-right text-[11px] font-bold uppercase tracking-wide text-black">
                      Certificados
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(visaoGeral?.tabela ?? []).map((item) => {
                    const status = statusApiParaUi(item.status)
                    const gerentes: GerenteBadge[] = item.gerentes.map((g, i) => {
                      const cor = corGerentePorIndice(i)
                      return {
                        iniciais: iniciaisDeNome(g.nome),
                        corBg: cor.corBg,
                        corTexto: cor.corTexto,
                      }
                    })
                    return (
                      <tr key={item.id} className="border-b border-neutral-100 last:border-b-0">
                        <td className="py-4 pr-4 text-sm font-bold text-black">{item.titulo}</td>
                        <td className="py-4 pr-4">
                          <GerentesCell
                            gerentes={gerentes}
                            total={item.gerentesTotal || gerentes.length}
                          />
                        </td>
                        <td className="py-4 pr-4">
                          <StatusBadge status={status} />
                        </td>
                        <td
                          className="whitespace-nowrap py-4 pr-4 text-sm"
                          style={{ color: colors.grayText }}
                        >
                          {formatarDataBr(item.ultimoAcessoEm)}
                        </td>
                        <td className="py-4">
                          <div className="flex justify-end">
                            <CertificadosCell
                              emitidos={item.certificados.concluidos}
                              total={item.certificados.total}
                            />
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {(visaoGeral?.tabela ?? []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-sm"
                        style={{ color: colors.grayMuted }}
                      >
                        Nenhum treinamento ativo.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
