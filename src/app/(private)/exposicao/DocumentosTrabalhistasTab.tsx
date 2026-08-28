'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Info, ArrowRight, ThumbsUp } from 'lucide-react'
import AppCheckbox, {
  APP_CHECKBOX_CHECKED_ROW_BG,
  APP_CHECKBOX_GREEN,
} from '@/app/components/ui/appCheckbox'
import AppLoading from '@/app/components/ui/appLoading'
import AnimatedValue, { useAnimatedProgress } from '@/app/components/ui/animatedValue'
import Button from '@/app/components/ui/appButton'
import { colors } from '@/app/colors'
import { nextClient } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import type {
  ApiSuccess,
  DocumentoTrabalhistaItem,
  DocumentosTrabalhistasResponse,
} from '@/types/api/documento-trabalhista'
import {
  DRE_CORES,
  HREF_PLANOS_DOCUMENTOS_TRABALHISTAS,
  type InsightsDreAbaId,
} from './constants'
import MenuInsightsDre from './MenuInsightsDre'
import { extrairData } from '@/utils/extrairData'
import { IconeExposicao } from '@/icons/icons'
import { useEscopoExposicao } from './useEscopoExposicao'
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'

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
      <IconeExposicao className="size-12 opacity-40" aria-hidden />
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

function recalcularCobertura(categorias: DocumentosTrabalhistasResponse['categorias']) {
  const documentos = categorias.flatMap((categoria) => categoria.documentos)
  const total = documentos.length
  const marcados = documentos.filter((documento) => documento.possui).length
  return {
    marcados,
    total,
    percentual: total > 0 ? Math.round((marcados / total) * 100) : 0,
  }
}

function corBarraCobertura(percentual: number): string {
  if (percentual <= 39) return '#E21571'
  if (percentual <= 60) return '#EA580C'
  return APP_CHECKBOX_GREEN
}

function BlocoSkeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`} aria-hidden />
}

function CardCoberturaSkeleton() {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm" aria-busy="true" aria-label="Carregando cobertura">
      <div className="mb-3 flex items-center justify-between gap-4">
        <BlocoSkeleton className="h-5 w-44" />
        <BlocoSkeleton className="h-7 w-36" />
      </div>
      <div className="relative h-3.5 overflow-hidden rounded-full bg-slate-100">
        <div className="absolute inset-0 animate-pulse bg-slate-200" />
        <div className="absolute inset-y-0 left-0 w-1/3 animate-pulse rounded-full bg-slate-300" />
      </div>
      <BlocoSkeleton className="mt-3 h-3 w-full max-w-md" />
    </div>
  )
}

function prioridadeDocumentoLabel(prioridade: DocumentoTrabalhistaItem['prioridade']): string {
  return prioridade === 'ALTA' ? 'Prioridade Alta' : 'Prioridade Média'
}

function prioridadeDocumentoStyle(prioridade: DocumentoTrabalhistaItem['prioridade']) {
  return prioridade === 'ALTA'
    ? { backgroundColor: '#FCE7F3', color: '#E21571' }
    : { backgroundColor: '#FEF3C7', color: '#B45309' }
}

function ModalDocumentoTrabalhista({
  documento,
  onClose,
}: {
  documento: DocumentoTrabalhistaItem
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="documento-trabalhista-modal-title"
      onClick={onClose}
    >
      <div
        className="w-[450px] rounded-lg bg-white p-[30px] text-black shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3">
          <div className="flex justify-end">
            <button
              type="button"
              className="cursor-pointer text-xs text-slate-500 transition-colors hover:text-black"
              onClick={onClose}
            >
              Fechar
            </button>
          </div>
          <h3
            id="documento-trabalhista-modal-title"
            className="mt-3 text-center text-[20px] font-bold"
          >
            {documento.titulo}
          </h3>
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-black">{documento.descricao}</p>

        <button
          type="button"
          className="mt-6 w-full rounded-md bg-black px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          onClick={onClose}
        >
          Ok, entendi
        </button>
      </div>
    </div>
  )
}

function CardDocumentoTrabalhista({
  documento,
  updating,
  onToggle,
  onInfo,
}: {
  documento: DocumentoTrabalhistaItem
  updating: boolean
  onToggle: (documento: DocumentoTrabalhistaItem) => void
  onInfo: (documento: DocumentoTrabalhistaItem) => void
}) {
  const marcado = documento.possui
  const planoEmCurso = documento.planoAcao?.status === 'EM_CURSO'

  return (
    <div
      className="flex items-center gap-3 rounded-lg border px-4 py-3 shadow-sm transition-colors"
      style={{
        backgroundColor: marcado ? APP_CHECKBOX_CHECKED_ROW_BG : '#FFFFFF',
        borderColor: marcado ? '#C5DDD6' : '#E2E8F0',
      }}
    >
      <AppCheckbox
        checked={marcado}
        disabled={updating}
        aria-label={`Marcar ${documento.titulo}`}
        onChange={() => onToggle(documento)}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-base font-bold leading-tight text-black">{documento.titulo}</span>
          <button
            type="button"
            onClick={() => onInfo(documento)}
            className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-500 transition-colors hover:text-black"
            aria-label={`Ver detalhes de ${documento.titulo}`}
          >
            <Info className="cursor-pointer" size={14} aria-hidden />
          </button>
          <span
            className="rounded-[3px] px-2 py-0.5 text-[10px] font-bold uppercase"
            style={prioridadeDocumentoStyle(documento.prioridade)}
          >
            {prioridadeDocumentoLabel(documento.prioridade)}
          </span>
        </div>
        <p className="mt-0.5 text-sm leading-snug text-black">{documento.subtitulo}</p>
      </div>

      {marcado ? (
        <Link
          href={HREF_PLANOS_DOCUMENTOS_TRABALHISTAS}
          className="hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold uppercase transition-opacity hover:opacity-80 sm:inline-flex"
          style={{ backgroundColor: '#D1FAE5', color: APP_CHECKBOX_GREEN }}
        >
          <ThumbsUp className="size-3.5" aria-hidden />
          PROTEGIDO
        </Link>
      ) : planoEmCurso ? (
        <Link
          href={HREF_PLANOS_DOCUMENTOS_TRABALHISTAS}
          className="hidden shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold uppercase text-slate-800 transition-colors hover:bg-slate-50 sm:inline-flex"
        >
          Acompanhar
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      ) : (
        <Link
          href={HREF_PLANOS_DOCUMENTOS_TRABALHISTAS}
          className="hidden shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:inline-flex"
          style={{ backgroundColor: colors.blueButton }}
        >
          CRIAR PLANO +
        </Link>
      )}
    </div>
  )
}

export default function DocumentosTrabalhistasTab({
  abaAtiva,
}: {
  abaAtiva: InsightsDreAbaId
}) {
  useRegistrarUsoPlataformaMount('DOC_TRABALHISTAS')
  const { possessivo } = useEscopoExposicao()
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [dados, setDados] = useState<DocumentosTrabalhistasResponse | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [documentoModal, setDocumentoModal] = useState<DocumentoTrabalhistaItem | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    setErro(null)
    try {
      const raw = await nextClient<
        DocumentosTrabalhistasResponse | ApiSuccess<DocumentosTrabalhistasResponse>
      >('/api/documento-trabalhista/empresa')
      setDados(extrairData(raw))
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar os documentos trabalhistas'))
      setDados(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const alternarDocumento = useCallback(
    async (documento: DocumentoTrabalhistaItem) => {
      if (!dados || updatingId) return

      const possui = !documento.possui
      const anterior = dados
      const proximasCategorias = dados.categorias.map((categoria) => ({
        ...categoria,
        documentos: categoria.documentos.map((item) =>
          item.id === documento.id
            ? {
                ...item,
                possui,
                planoAcao: {
                  ...item.planoAcao,
                  status: possui ? ('CONCLUIDA' as const) : null,
                },
              }
            : item,
        ),
      }))

      setDados({
        ...dados,
        categorias: proximasCategorias,
        cobertura: recalcularCobertura(proximasCategorias),
      })
      setUpdatingId(documento.id)
      setErro(null)

      try {
        await nextClient<ApiSuccess<unknown>>(
          `/api/documento-trabalhista/empresa/${encodeURIComponent(documento.id)}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ possui }),
          },
        )
      } catch (e) {
        setDados(anterior)
        setErro(extrairMensagemErro(e, 'Não foi possível atualizar o documento'))
      } finally {
        setUpdatingId(null)
      }
    },
    [dados, updatingId],
  )

  const cobertura = dados?.cobertura ?? { marcados: 0, total: 0, percentual: 0 }
  const corBarra = corBarraCobertura(cobertura.percentual)
  const percentualBarraAnimado = useAnimatedProgress(loading ? 0 : cobertura.percentual, {
    animateOnChange: true,
  })

  return (
    <>
      <section style={{ backgroundColor: DRE_CORES.heroBg }} className="px-5 pb-10 pt-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <MenuInsightsDre ativa={abaAtiva} />
          <header className="">
            <img
              className="mb-3 h-10 w-10"
              src="/betaProfileMan2.png"
              alt=""
              aria-hidden
            />
            <h1 className=" text-2xl font-normal leading-tight text-white sm:text-[1.85rem]">
              <span className="font-bold">Lista dos documentos legais que protegem {possessivo} de autuações, litígios e
                passivos trabalhistas.</span> Marque abaixo os que você já possui para acompanhar sua
              cobertura.
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/90">
              <span>Iniciativa de Compliance</span>
              <span className="rounded-[4px] bg-[#CC9BDC] px-2 py-0.5 text-[10px] font-bold text-[#74218F]">
                Beta
              </span>
            </p>
          </header>

          {loading ? (
            <CardCoberturaSkeleton />
          ) : (
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-4 text-black">
                <AnimatedValue
                  className="text-base font-bold"
                  animation={{
                    end: cobertura.marcados,
                    extra: {
                      prefix: ' de ',
                      end: cobertura.total,
                      suffix: ' documentos',
                    },
                  }}
                />
                <AnimatedValue
                  className="text-xl font-extrabold"
                  animateOnChange
                  animation={{
                    end: cobertura.percentual,
                    suffix: '% de cobertura',
                  }}
                />
              </div>
              <div className="h-3.5 overflow-hidden rounded-[3px] bg-slate-100">
                <div
                  className="h-full rounded-[3px]"
                  style={{
                    width: `${percentualBarraAnimado}%`,
                    backgroundColor: corBarra,
                  }}
                />
              </div>
              <p className="mt-3 text-xs text-black">
                Empresas com cobertura abaixo de 60% têm 3X mais chance de Processos Trabalhistas.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white px-5 py-10">
        <div className="mx-auto max-w-6xl">
          {erro ? (
            <div
              className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="status"
            >
              {erro}
            </div>
          ) : null}

          {loading ? (
            <AppLoading text="Carregando documentos..." />
          ) : dados ? (
            <div className="space-y-8">
              {dados.categorias.map((categoria) => (
                <section key={categoria.id} className="space-y-3">
                  <h2 className="text-[15px] font-bold text-black">{categoria.nome}:</h2>
                  <div className="space-y-3">
                    {categoria.documentos.map((documento) => (
                      <CardDocumentoTrabalhista
                        key={documento.id}
                        documento={documento}
                        updating={updatingId === documento.id}
                        onToggle={alternarDocumento}
                        onInfo={setDocumentoModal}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <EstadoVazio
              titulo="Nenhum documento encontrado"
              mensagem="Não encontramos documentos trabalhistas para listar no momento."
            />
          )}
        </div>
      </section>

      {documentoModal ? (
        <ModalDocumentoTrabalhista
          documento={documentoModal}
          onClose={() => setDocumentoModal(null)}
        />
      ) : null}
    </>
  )
}
