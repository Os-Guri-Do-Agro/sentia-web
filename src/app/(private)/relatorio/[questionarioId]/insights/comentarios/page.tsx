'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2, RefreshCw } from 'lucide-react'
import { Modal, toast } from '@heroui/react'
import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import { nextClient } from '@/app/service/nextClient'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import { nomeArquivoPdfRelatorio } from '@/app/(private)/relatorio/relatorioPaths'
import { extrairMensagemErro } from '@/app/service/error'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import type { RespostasSugestaoPagina } from '@/types/api/respostas-sugestao'
import { useRelatorioQuestionarioStore } from '@/stores/relatorioQuestionarioStore'
import RelatorioInsightsCabecalho from '../relatorioInsightsCabecalho'
import {
  extrairData,
  previewSugestao,
  textoDaSugestao,
} from '@/app/(private)/relatorio/[questionarioId]/insights/insightsRelatorioShared'

export default function RelatorioInsightsComentariosPage() {
  const params = useParams()
  const router = useRouter()
  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )

  const questionario = useRelatorioQuestionarioStore(
    (s) => s.questionarioPorId[questionarioId] ?? null,
  )
  const estatisticas = useRelatorioQuestionarioStore(
    (s) => s.estatisticasPorId[questionarioId] ?? null,
  )
  const loadingCabecalho = useRelatorioQuestionarioStore((s) => {
    const loadingQ = s.loading[questionarioId]?.questionario === true
    const loadingE =
      s.loading[questionarioId]?.estatisticas === true && !s.carregado[questionarioId]?.estatisticas
    return loadingQ || loadingE
  })
  const erroCabecalho = useRelatorioQuestionarioStore(
    (s) => s.erro[questionarioId]?.questionario ?? s.erro[questionarioId]?.estatisticas ?? null,
  )

  const [comentarios, setComentarios] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loadingComentarios, setLoadingComentarios] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)
  const [erroComentarios, setErroComentarios] = useState<string | null>(null)
  const [gerandoPdf, setGerandoPdf] = useState(false)
  const [sugestaoModal, setSugestaoModal] = useState<{ open: boolean; texto: string }>({
    open: false,
    texto: '',
  })

  const cabecalhoPdfRef = useRef<HTMLDivElement>(null)
  const listaScrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const buscandoRef = useRef(false)
  const pageRef = useRef(page)
  const totalPagesRef = useRef(totalPages)
  const carregarMaisRef = useRef<() => void>(() => {})
  /** Após carregar uma página, exige novo scroll na lista antes da próxima. */
  const exigirScrollAposCargaRef = useRef(false)

  useEffect(() => {
    pageRef.current = page
    totalPagesRef.current = totalPages
  }, [page, totalPages])

  const extrairPaginaResposta = useCallback(
    (payload: RespostasSugestaoPagina | { data: RespostasSugestaoPagina }): RespostasSugestaoPagina => {
      const primeiro = extrairData(payload)
      if (Array.isArray(primeiro.itens)) return primeiro
      if (primeiro && typeof primeiro === 'object' && 'data' in primeiro) {
        return extrairData(primeiro as { data: RespostasSugestaoPagina })
      }
      return primeiro
    },
    [],
  )

  const normalizarPagina = useCallback((raw: RespostasSugestaoPagina): RespostasSugestaoPagina => {
    const itens = Array.isArray(raw.itens) ? raw.itens : []
    const pageSize = raw.pageSize > 0 ? raw.pageSize : itens.length || 50
    const total = raw.total >= 0 ? raw.total : itens.length
    const totalPages =
      raw.totalPages > 0
        ? raw.totalPages
        : total > 0 && pageSize > 0
          ? Math.max(1, Math.ceil(total / pageSize))
          : 1
    return {
      itens,
      total,
      page: raw.page > 0 ? raw.page : 1,
      pageSize,
      totalPages,
    }
  }, [])

  const carregarPagina = useCallback(
    async (pagina: number, append: boolean) => {
      if (!questionarioId || buscandoRef.current) return
      buscandoRef.current = true
      if (append) setCarregandoMais(true)
      else setLoadingComentarios(true)

      try {
        const res = await nextClient<RespostasSugestaoPagina | { data: RespostasSugestaoPagina }>(
          `/api/questionario/${questionarioId}/respostas-sugestao?page=${pagina}`,
        )
        const data = normalizarPagina(extrairPaginaResposta(res))
        setPage(data.page)
        setTotalPages(data.totalPages)
        pageRef.current = data.page
        totalPagesRef.current = data.totalPages
        setComentarios((prev) => (append ? [...prev, ...data.itens] : data.itens))
      } catch (e) {
        const msg = extrairMensagemErro(e, 'Erro ao carregar comentários')
        setErroComentarios(msg)
        toast.danger(msg)
        if (!append) setComentarios([])
      } finally {
        buscandoRef.current = false
        setCarregandoMais(false)
        setLoadingComentarios(false)
        if (append) exigirScrollAposCargaRef.current = true
      }
    },
    [questionarioId, normalizarPagina, extrairPaginaResposta],
  )

  const listaNoFim = useCallback((lista: HTMLDivElement) => {
    const restante = lista.scrollHeight - lista.scrollTop - lista.clientHeight
    return restante <= 80
  }, [])

  const carregarMaisSePreciso = useCallback(() => {
    if (buscandoRef.current) return
    if (pageRef.current >= totalPagesRef.current) return

    const lista = listaScrollRef.current
    if (!lista) return

    const semBarraDeRolagem = lista.scrollHeight <= lista.clientHeight + 4
    if (exigirScrollAposCargaRef.current && !semBarraDeRolagem) return
    if (!semBarraDeRolagem && !listaNoFim(lista)) return

    carregarPagina(pageRef.current + 1, true)
  }, [carregarPagina, listaNoFim])

  useEffect(() => {
    carregarMaisRef.current = carregarMaisSePreciso
  }, [carregarMaisSePreciso])

  async function carregarCabecalho() {
    if (!questionarioId) return
    const store = useRelatorioQuestionarioStore.getState()
    await store.fetchQuestionario(questionarioId)
    await store.ensureEstatisticas(questionarioId)
    const errs = useRelatorioQuestionarioStore.getState().erro[questionarioId]
    if (errs?.questionario) toast.danger(errs.questionario)
    else if (errs?.estatisticas) toast.danger(errs.estatisticas)
  }

  async function baixarPdf() {
    if (!cabecalhoPdfRef.current || gerandoPdf || !questionario) return
    setGerandoPdf(true)
    try {
      await baixarElementoComoPdfA4(
        cabecalhoPdfRef.current,
        nomeArquivoPdfRelatorio('insights', questionario.titulo, questionarioId),
      )
      toast.success('PDF baixado.')
    } catch (e) {
      toast.danger(extrairMensagemErro(e, 'Erro ao gerar o PDF'))
    } finally {
      setGerandoPdf(false)
    }
  }

  useEffect(() => {
    carregarCabecalho()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionarioId])

  useEffect(() => {
    if (!questionarioId) return
    exigirScrollAposCargaRef.current = false
    setComentarios([])
    setPage(1)
    setTotalPages(1)
    carregarPagina(1, false)
  }, [questionarioId, carregarPagina])

  const listaPronta =
    !loadingCabecalho && !loadingComentarios && !!questionario && !!estatisticas

  useEffect(() => {
    if (!listaPronta) return

    const lista = listaScrollRef.current
    const sentinela = sentinelRef.current
    if (!lista) return

    const verificar = () => carregarMaisRef.current()

    const onScroll = () => {
      exigirScrollAposCargaRef.current = false
      verificar()
    }

    lista.addEventListener('scroll', onScroll, { passive: true })

    let observer: IntersectionObserver | undefined
    if (sentinela) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) verificar()
        },
        { root: lista, rootMargin: '0px', threshold: 0 },
      )
      observer.observe(sentinela)
    }

    return () => {
      lista.removeEventListener('scroll', onScroll)
      observer?.disconnect()
    }
  }, [listaPronta])

  const bloquearRelatorioNaoFinalizado =
    !loadingCabecalho &&
    !erroCabecalho &&
    questionario != null &&
    parseQuestionarioSituacao(questionario.status) !== QuestionarioSituacao.Finalizado

  useEffect(() => {
    if (!bloquearRelatorioNaoFinalizado) return
    toast.warning('O relatório só fica disponível após o questionário ser finalizado.')
    router.replace('/home')
  }, [bloquearRelatorioNaoFinalizado, router])

  if (bloquearRelatorioNaoFinalizado) {
    return <div className="min-h-dvh w-full bg-white" aria-hidden />
  }

  const loading = loadingCabecalho || (loadingComentarios && comentarios.length === 0)

  return (
    <div
      className="w-full min-w-0 p-4 sm:p-6"
      style={{ backgroundColor: colors.white }}
    >
      <div className="mx-auto w-full min-w-0 max-w-[1240px]">
        <div className="min-w-0 space-y-4 pb-10 sm:pb-12">
          {loading ? (
            <AppLoading
              text="Carregando comentários..."
              className="flex w-full items-center justify-center gap-2 py-16"
              iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
            />
          ) : null}

          {!loading && erroCabecalho && !questionario ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {erroCabecalho}
            </div>
          ) : null}

          {!loading && erroComentarios && questionario ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {erroComentarios}
            </div>
          ) : null}

          {!loadingCabecalho && !questionario && !erroCabecalho ? (
            <button
              type="button"
              onClick={carregarCabecalho}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-black"
            >
              <RefreshCw size={14} />
              Tentar novamente
            </button>
          ) : null}

          {!loadingCabecalho && questionario && estatisticas ? (
            <>
              <div ref={cabecalhoPdfRef} className="shrink-0">
                <RelatorioInsightsCabecalho
                  questionario={questionario}
                  estatisticas={estatisticas}
                  gerandoPdf={gerandoPdf}
                  onBaixarPdf={baixarPdf}
                  onLogoError={() => {
                    if (questionarioId) {
                      void useRelatorioQuestionarioStore.getState().fetchQuestionario(questionarioId)
                    }
                  }}
                />
              </div>

              <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Comentários</h2>
                  <p className="mt-1 text-xs text-slate-500">Comentários dos seus colaboradores</p>
                </div>

                <div
                  ref={listaScrollRef}
                  className="mt-4 max-h-[min(70vh,720px)] min-h-[min(55vh,560px)] overflow-y-auto overscroll-y-contain pr-1"
                >
                  <div className="pb-6 sm:pb-8">
                  <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {comentarios.map((sugestao, idx) => {
                      const textoCompleto = textoDaSugestao(sugestao)
                      const { preview, expandir } = previewSugestao(textoCompleto)
                      return (
                        <article
                          key={`sugestao-${idx}`}
                          className="flex h-full min-h-[140px] flex-col rounded-lg border border-slate-100 bg-slate-50/30 px-3 py-3"
                        >
                          <p className="min-h-0 flex-1 line-clamp-6 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-700">
                            {preview || '—'}
                          </p>
                          {expandir ? (
                            <button
                              type="button"
                              className="mt-3 cursor-pointer text-left text-sm font-normal text-[#2563eb] hover:underline"
                              onClick={() => setSugestaoModal({ open: true, texto: textoCompleto })}
                            >
                              Ver Comentário completo
                            </button>
                          ) : null}
                        </article>
                      )
                    })}
                    {!loadingComentarios && comentarios.length === 0 ? (
                      <p className="text-sm text-slate-500">Nenhum comentário disponível.</p>
                    ) : null}
                  </div>

                  <div ref={sentinelRef} className="flex justify-center pt-4 pb-2">
                    {carregandoMais ? (
                      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 size={16} className="animate-spin" />
                        Carregando mais comentários...
                      </span>
                    ) : null}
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
            </>
          ) : null}
        </div>

        <Modal
          isOpen={sugestaoModal.open}
          onOpenChange={(open) => {
            if (!open) setSugestaoModal((s) => ({ ...s, open: false }))
          }}
        >
          <Modal.Backdrop>
            <Modal.Container>
              <Modal.Dialog className="relative flex max-h-[85vh] w-full max-w-md flex-col rounded-lg border border-slate-200 bg-white p-5 pt-11 shadow-[0_8px_30px_rgba(15,23,42,0.12)]">
                <button
                  type="button"
                  onClick={() => setSugestaoModal((s) => ({ ...s, open: false }))}
                  className="absolute right-4 top-3 cursor-pointer text-sm font-normal text-slate-500 transition-colors hover:text-slate-800"
                >
                  Fechar
                </button>
                <Modal.Body className="max-h-[min(70vh,32rem)] overflow-y-auto px-0 py-0">
                  <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-700">
                    {sugestaoModal.texto}
                  </p>
                </Modal.Body>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </div>
    </div>
  )
}
