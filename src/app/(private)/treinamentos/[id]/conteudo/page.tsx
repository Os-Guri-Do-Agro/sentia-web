'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import confetti from 'canvas-confetti'
import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { colors } from '@/app/colors'
import TreinamentoFlowHeader from '@/app/components/layout/treinamentoFlowHeader'
import PdfViewer from '@/app/components/treinamento/pdfViewer'
import AppCheckbox from '@/app/components/ui/appCheckbox'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import type {
  ApiSuccess,
  TreinamentoConteudo,
  TreinamentoDetalhe,
  TreinamentoProgressoPatchResult,
} from '@/types/api/treinamento'
import { unwrapApiData } from '../../treinamentosUtils'

const CORES_CONFETE = ['#306ED0', '#84D8FC', '#22C55E', '#F59E0B', '#6E25D1', '#E9448D']

type ConfettiFire = (options?: confetti.Options) => Promise<null> | null

let confeteFire: ConfettiFire | null = null

function getConfettiFn() {
  if (typeof confetti === 'function') return confetti
  return (confetti as unknown as { default: typeof confetti }).default ?? null
}

function getConfeteFire(): ConfettiFire | null {
  if (typeof window === 'undefined') return null
  if (confeteFire) return confeteFire

  const confettiFn = getConfettiFn()
  if (typeof confettiFn !== 'function') return null

  const canvas = document.createElement('canvas')
  canvas.id = 'sentia-confetti-canvas'
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647;'
  document.body.appendChild(canvas)

  try {
    confeteFire = confettiFn.create(canvas, { resize: true, useWorker: true })
  } catch {
    confeteFire = confettiFn.create(canvas, { resize: true, useWorker: false })
  }
  return confeteFire
}

function dispararConfeteConclusao() {
  const fire = getConfeteFire()
  if (!fire) return

  const burst = (originX: number, angle: number) => {
    void fire({
      particleCount: 120,
      angle,
      spread: 80,
      startVelocity: 60,
      gravity: 0.6,
      ticks: 300,
      origin: { x: originX, y: 1.05 },
      colors: CORES_CONFETE,
      disableForReducedMotion: false,
    })
  }

  // Primeira onda: laterais + centro
  burst(0.1, 65)
  burst(0.5, 90)
  burst(0.9, 115)

  // Segunda onda (confete duplo)
  window.setTimeout(() => {
    burst(0.25, 75)
    burst(0.75, 105)
  }, 200)
}

export default function TreinamentoConteudoPage() {
  const params = useParams()
  const router = useRouter()
  const id = typeof params.id === 'string' ? params.id : ''

  const [conteudo, setConteudo] = useState<TreinamentoConteudo | null>(null)
  const [detalhe, setDetalhe] = useState<TreinamentoDetalhe | null>(null)
  const [indiceAtual, setIndiceAtual] = useState(0)
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sidebarAberta, setSidebarAberta] = useState(true)
  /** URL do PDF que realmente terminou de renderizar (evita confete com PDF anterior) */
  const [pdfCarregadoUrl, setPdfCarregadoUrl] = useState<string | null>(null)
  const confeteDisparadoRef = useRef(false)

  const carregar = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setErro(null)
    try {
      const [rawConteudo, rawDetalhe] = await Promise.all([
        nextClient<TreinamentoConteudo | ApiSuccess<TreinamentoConteudo>>(
          `/api/treinamento/${encodeURIComponent(id)}/conteudo`,
        ),
        nextClient<TreinamentoDetalhe | ApiSuccess<TreinamentoDetalhe>>(
          `/api/treinamento/${encodeURIComponent(id)}`,
        ).catch(() => null),
      ])
      const data = unwrapApiData(rawConteudo)
      setConteudo(data)
      if (rawDetalhe) setDetalhe(unwrapApiData(rawDetalhe))
      const ordenados = [...(data.submodulos ?? [])].sort((a, b) => a.ordem - b.ordem)
      let idx = 0
      if (data.ultimoSubmoduloId) {
        const found = ordenados.findIndex((s) => s.id === data.ultimoSubmoduloId)
        if (found >= 0) idx = found
      } else {
        const primeiroPendente = ordenados.findIndex((s) => !s.concluido)
        if (primeiroPendente >= 0) idx = primeiroPendente
      }
      setIndiceAtual(idx)
    } catch (e) {
      setErro(
        e instanceof NextClientError
          ? e.message
          : 'Não foi possível carregar o conteúdo.',
      )
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void carregar()
  }, [carregar])

  const submodulos = useMemo(() => {
    if (!conteudo) return []
    return [...conteudo.submodulos].sort((a, b) => a.ordem - b.ordem)
  }, [conteudo])

  const atual = submodulos[indiceAtual] ?? null
  const total = submodulos.length
  const percentual = conteudo?.percentual ?? 0
  const concluido = conteudo?.status === 'CONCLUIDO'
  const noUltimoPdf = total > 0 && indiceAtual === total - 1
  const pdfDoAtualPronto =
    !!atual?.signedUrl && pdfCarregadoUrl === atual.signedUrl

  useEffect(() => {
    if (!noUltimoPdf) confeteDisparadoRef.current = false
  }, [noUltimoPdf, atual?.id])

  useEffect(() => {
    if (loading || !noUltimoPdf || !pdfDoAtualPronto) return
    if (confeteDisparadoRef.current) return
    confeteDisparadoRef.current = true
    dispararConfeteConclusao()
  }, [loading, noUltimoPdf, pdfDoAtualPronto])

  async function marcarConcluido(submoduloId: string) {
    const raw = await nextClient<
      TreinamentoProgressoPatchResult | ApiSuccess<TreinamentoProgressoPatchResult>
    >(`/api/treinamento/submodulos/${encodeURIComponent(submoduloId)}/progresso`, {
      method: 'PATCH',
      body: JSON.stringify({ concluido: true }),
    })
    const result = unwrapApiData(raw)
    setConteudo((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        concluidos: result.concluidos,
        total: result.total,
        percentual: result.progresso.percentual,
        status: result.progresso.status,
        ultimoSubmoduloId: result.progresso.ultimoSubmoduloId,
        submodulos: prev.submodulos.map((s) =>
          s.id === submoduloId
            ? { ...s, concluido: true, concluidoEm: new Date().toISOString() }
            : s,
        ),
      }
    })
    return result
  }

  async function irProximo() {
    if (!atual || salvando) return
    setSalvando(true)
    setErro(null)
    try {
      if (!atual.concluido) {
        await marcarConcluido(atual.id)
      }
      if (indiceAtual < total - 1) {
        // Limpa imediatamente — não espera o effect (evita confete com PDF anterior)
        setPdfCarregadoUrl(null)
        setIndiceAtual((i) => i + 1)
      } else {
        try {
          await nextClient(`/api/treinamento/${encodeURIComponent(id)}/certificado`, {
            method: 'POST',
          })
        } catch {
          // já emitido ou ainda não elegível — a tela do certificado tenta GET/POST
        }
        router.push(`/treinamentos/${encodeURIComponent(id)}/certificado`)
      }
    } catch (e) {
      setErro(
        e instanceof NextClientError
          ? e.message
          : 'Não foi possível salvar o progresso.',
      )
    } finally {
      setSalvando(false)
    }
  }

  function irAnterior() {
    if (indiceAtual > 0) {
      setPdfCarregadoUrl(null)
      setIndiceAtual((i) => i - 1)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white">
      <TreinamentoFlowHeader
        percentual={percentual}
        concluido={concluido}
        onBack={() => router.push(`/treinamentos/${encodeURIComponent(id)}`)}
      />

      {loading ? (
        <p className="p-8 text-sm" style={{ color: colors.grayMuted }}>
          Carregando conteúdo…
        </p>
      ) : erro && !conteudo ? (
        <p className="p-8 text-sm text-red-600">{erro}</p>
      ) : conteudo ? (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside
            className={`hidden h-full shrink-0 overflow-hidden border-r border-neutral-100 bg-white transition-[width] duration-200 ease-out sm:block ${sidebarAberta ? 'w-[340px]' : 'w-0 border-r-0'
              }`}
          >
            <div
              className={`flex h-full w-[340px] flex-col overflow-y-auto p-5 ${sidebarAberta ? '' : 'pointer-events-none'
                }`}
            >
              <button
                type="button"
                onClick={() => setSidebarAberta(false)}
                className="mb-4 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md p-1 text-sm font-medium transition-opacity hover:opacity-70"
                style={{ color: colors.black }}
              >
                <ChevronLeft size={18} aria-hidden />
                Recolher
              </button>

              <div className="flex items-baseline justify-between text-sm" style={{ color: colors.grayMuted }}>
                {detalhe?.ordem != null ? <span>Módulo {detalhe.ordem}</span> : <span>Conteúdo</span>}
                {detalhe?.duracaoMinutos ? <span>{detalhe.duracaoMinutos} min</span> : null}
              </div>
              <h2 className="mt-2 text-base font-bold leading-snug text-black">{conteudo.titulo}</h2>

              <ul className="mt-3 flex flex-col gap-1">
                {submodulos.map((sub, index) => {
                  const ativo = index === indiceAtual
                  return (
                    <li
                      key={sub.id}
                      className="flex items-start gap-2.5 rounded-[8px] px-2 py-2"
                      style={ativo ? { backgroundColor: '#F5F5F5' } : undefined}
                    >
                      <AppCheckbox
                        checked={sub.concluido}
                        readOnly
                        size="sm"
                        className="mt-0.5"
                      />
                      <span
                        className={`text-sm leading-snug ${ativo || sub.concluido ? 'font-semibold text-black' : ''}`}
                        style={{ color: colors.black }}
                      >
                        {sub.titulo}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </aside>

          <section
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-5 py-6 sm:px-8"
            style={{ backgroundColor: '#F5F5F5' }}
          >
            <div className="mb-4 shrink-0">
              {!sidebarAberta ? (
                <button
                  type="button"
                  onClick={() => setSidebarAberta(true)}
                  className="mb-3 hidden max-w-full cursor-pointer items-center gap-3 rounded-[8px] border border-neutral-200 bg-white px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:border-neutral-300 hover:bg-neutral-50 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] sm:inline-flex"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-neutral-100 text-black">
                    <List size={16} strokeWidth={2.25} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-black">
                      {atual?.titulo ?? 'Sumário'}
                    </span>
                    <span
                      className="mt-0.5 block text-xs font-medium"
                      style={{ color: colors.grayMuted }}
                    >
                      {Math.min(indiceAtual + 1, total)}/{total}
                      {' · '}
                      Abrir sumário
                    </span>
                  </span>
                  <ChevronRight
                    size={16}
                    strokeWidth={2.25}
                    className="shrink-0 opacity-40"
                    aria-hidden
                  />
                </button>
              ) : null}
              <h1 className="text-[24px] font-bold leading-tight text-black sm:text-[28px]">
                {conteudo.titulo}
              </h1>
              {detalhe?.descricao ? (
                <p className="mt-2 text-sm leading-relaxed" style={{ color: colors.black }}>
                  {detalhe.descricao}
                </p>
              ) : null}
              {(detalhe?.habilidades ?? []).length > 0 ? (
                <div className="mt-1 flex flex-wrap gap-2">
                  {detalhe!.habilidades.map((hab) => (
                    <span
                      key={hab}
                      className="rounded-[6px] px-3 py-2 text-[11px] font-bold uppercase tracking-wide"
                      style={{ backgroundColor: '#F4F1FE', color: '#6E25D1' }}
                    >
                      {hab}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <article className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-white">
              {atual?.signedUrl ? (
                <PdfViewer
                  key={atual.id}
                  url={atual.signedUrl}
                  title={atual.titulo}
                  onLoadStart={() => setPdfCarregadoUrl(null)}
                  onLoad={(loadedUrl) => setPdfCarregadoUrl(loadedUrl)}
                />
              ) : (
                <div
                  className="flex min-h-[280px] flex-1 items-center justify-center text-sm"
                  style={{ color: colors.grayMuted }}
                >
                  Conteúdo indisponível no momento.
                </div>
              )}
            </article>

            {erro ? <p className="mt-3 shrink-0 text-sm text-red-600">{erro}</p> : null}

            <div className="mt-4 flex shrink-0 items-center justify-between gap-3">
              <span className="text-sm font-medium" style={{ color: colors.grayMuted }}>
                {Math.min(indiceAtual + 1, total)}/{total}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={irAnterior}
                  disabled={indiceAtual === 0 || salvando}
                  className="cursor-pointer rounded-[8px] border border-neutral-200 bg-white px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-black transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => void irProximo()}
                  disabled={salvando}
                  className="cursor-pointer rounded-[8px] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: colors.black }}
                >
                  {salvando
                    ? 'Salvando…'
                    : indiceAtual >= total - 1
                      ? 'Concluir'
                      : 'Próximo'}
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
