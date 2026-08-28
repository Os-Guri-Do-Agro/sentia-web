'use client'

import Image from 'next/image'
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCookies } from 'react-cookie'
import { Pencil, RefreshCw, TriangleAlert } from 'lucide-react'
import { Modal, toast } from '@heroui/react'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import RadioPopoverSelect from '@/app/components/ui/radioPopoverSelect'
import PaginationControls from '@/app/(private)/questionnaire/list/PaginationControls'
import CampoDataDiaMesAno from '@/app/(private)/relatorio/[questionarioId]/planos/campoDataDiaMesAno'
import CampoResponsavelAcao from '@/app/(private)/relatorio/[questionarioId]/planos/campoResponsavelAcao'
import {
  acaoSemStatusIniciado,
  classesBadgeStatus,
  dataInputParaIso,
  dataRevisaoValida,
  extrairData,
  formatarDataPtBR,
  isoParaDataDiaMesAno,
  labelBadgeStatus,
  OPCOES_STATUS_ACAO,
} from '@/app/(private)/relatorio/[questionarioId]/planos/planosUtils'
import PlanoAcaoLinhaMenu from '@/app/components/plano-acao/planoAcaoLinhaMenu'
import {
  contextoPlanoAcaoMe,
  hrefPaginaAcaoMe,
} from '@/app/components/plano-acao/planoAcaoPaths'
import { usePlanoAcaoAnexarArquivo } from '@/app/components/plano-acao/usePlanoAcaoAnexarArquivo'
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'
import { getUserClaimsFromToken, initialsFromName } from '@/app/service/decodeJwtPayload'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'
import type {
  PlanoAcaoMeItem,
  PlanoAcaoMeListResponse,
  PlanoAcaoMeTipo,
  ResumoPlanoAcaoMe,
} from '@/types/api/plano-acao-me'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

const PAGE_SIZE = 5

/** Tipos cuja tela de domínio exibe exclusão (NR-1 e Regulatórios). */
const TIPOS_COM_EXCLUSAO: ReadonlySet<PlanoAcaoMeTipo> = new Set([
  'NR1',
  'REGULATORIOS',
])

function podeExcluirPlano(tipo: PlanoAcaoMeTipo): boolean {
  return TIPOS_COM_EXCLUSAO.has(tipo)
}

/** Descrição editável só no domínio NR-1. */
function descricaoEditavel(tipo: PlanoAcaoMeTipo): boolean {
  return tipo === 'NR1'
}

/** Status inicial do formulário, alinhado à tela de domínio de cada `tipo`. */
function statusInicialEdicao(
  tipo: PlanoAcaoMeTipo,
  status: StatusPlanoAcaoAcao | null,
): StatusPlanoAcaoAcao | null {
  if (tipo === 'TRANSPARENCIA_SALARIAL') {
    return status === 'CONCLUIDA' ? 'CONCLUIDA' : null
  }
  if (tipo === 'NR1') {
    return status === 'ATRASADA' ? 'EM_CURSO' : status ?? 'EM_CURSO'
  }
  // DOC_TRABALHISTA e REGULATORIOS
  return status === 'ATRASADA' ? 'EM_CURSO' : status ?? null
}

type OpcaoStatusUi = { value: string; label: string }

/** Opções do select de status, alinhadas à tela de domínio de cada `tipo`. */
function opcoesStatusPorTipo(tipo: PlanoAcaoMeTipo): OpcaoStatusUi[] {
  if (tipo === 'TRANSPARENCIA_SALARIAL') {
    return [
      { value: '', label: 'NÃO INICIADA' },
      { value: 'CONCLUIDA', label: 'CONCLUÍDA' },
    ]
  }
  if (tipo === 'NR1') {
    return OPCOES_STATUS_ACAO.map((opcao) => ({
      value: opcao.valor,
      label: opcao.label,
    }))
  }
  // DOC_TRABALHISTA e REGULATORIOS
  return [
    { value: '', label: 'NÃO INICIADA' },
    ...OPCOES_STATUS_ACAO.map((opcao) => ({
      value: opcao.valor,
      label: opcao.label,
    })),
  ]
}

function rotaMutacaoPlanoAcaoMe(item: PlanoAcaoMeItem): string | null {
  const id = encodeURIComponent(item.id)
  switch (item.tipo) {
    case 'NR1':
      return `/api/plano-acao/acoes/${id}`
    case 'REGULATORIOS':
      return `/api/questionario/insights-riscos/plano-acao/${id}`
    case 'DOC_TRABALHISTA':
      return `/api/documento-trabalhista/empresa/plano-acao/${id}`
    case 'TRANSPARENCIA_SALARIAL':
      return `/api/relatorio-semestral/empresa/plano-acao/${id}`
    default:
      return null
  }
}

const RESUMO_VAZIO: ResumoPlanoAcaoMe = {
  totalAcoes: 0,
  acoesEmCurso: 0,
  acoesConcluidas: 0,
  acoesAtrasadas: 0,
  progressoGeralPercentual: 0,
}

const cardClass =
  'rounded-xl border border-slate-200/80 bg-[#F5F5F5] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'

const BADGE_AREA_CLASS =
  'inline-flex h-7 w-[9.5rem] shrink-0 items-center justify-center truncate rounded bg-[#F4F4F4] px-2 text-[10px] font-semibold uppercase tracking-wide text-black'

const modalInputClass =
  'w-full rounded-lg border border-[#1DA1F2]/70 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

function nomeResponsavel(item: PlanoAcaoMeItem): string {
  return item.responsavelVinculo?.nome?.trim() || item.responsavel?.trim() || ''
}

export default function MeusPlanosAcaoTab() {
  useRegistrarUsoPlataformaMount('MEUS_PLANOS_ACAO')
  const router = useRouter()
  const anexar = usePlanoAcaoAnexarArquivo()
  const [cookies] = useCookies(['token'])
  const escopoCentroCusto = useMemo(
    () => Boolean(getUserClaimsFromToken(cookies.token).centroCustoId),
    [cookies.token],
  )

  const [itens, setItens] = useState<PlanoAcaoMeItem[]>([])
  const [resumo, setResumo] = useState<ResumoPlanoAcaoMe>(RESUMO_VAZIO)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [vinculos, setVinculos] = useState<AcessoVinculo[]>([])
  const [itemParaExcluir, setItemParaExcluir] = useState<PlanoAcaoMeItem | null>(null)
  const [excluindo, setExcluindo] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [modalAcao, setModalAcao] = useState<{
    open: boolean
    item: PlanoAcaoMeItem | null
  }>({ open: false, item: null })
  const [acaoForm, setAcaoForm] = useState({
    descricao: '',
    responsavel: '',
    responsavelVinculoId: null as string | null,
    prazo: '',
    status: null as StatusPlanoAcaoAcao | null,
  })

  const podeSalvarAcao = useMemo(() => {
    const descricaoOk = descricaoEditavel(modalAcao.item?.tipo ?? 'DOC_TRABALHISTA')
      ? Boolean(acaoForm.descricao.trim())
      : true
    return Boolean(
      descricaoOk && acaoForm.responsavel.trim() && dataRevisaoValida(acaoForm.prazo),
    )
  }, [acaoForm, modalAcao.item?.tipo])

  const carregarVinculos = useCallback(async () => {
    try {
      const raw = await nextClient<AcessoVinculo[] | { data: AcessoVinculo[] }>(
        '/api/acesso/vinculos',
      )
      const lista = extrairData(raw)
      setVinculos(Array.isArray(lista) ? lista : [])
    } catch {
      setVinculos([])
    }
  }, [])

  const carregar = useCallback(async (pagina: number, opts?: { silencioso?: boolean }) => {
    if (!opts?.silencioso) setLoading(true)
    setErro(null)
    try {
      const raw = await nextClient<PlanoAcaoMeListResponse | { data: PlanoAcaoMeListResponse }>(
        `/api/plano-acao/me?page=${pagina}&pageSize=${PAGE_SIZE}`,
      )
      const data = extrairData(raw)
      setItens(Array.isArray(data?.itens) ? data.itens : [])
      setResumo(data?.resumo ?? RESUMO_VAZIO)
      setPage(data?.page ?? pagina)
      setTotalPages(data?.totalPages ?? 0)
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar os planos de ação'))
      setItens([])
      setResumo(RESUMO_VAZIO)
      setTotalPages(0)
    } finally {
      if (!opts?.silencioso) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void carregarVinculos()
  }, [carregarVinculos])

  useEffect(() => {
    void carregar(page)
  }, [carregar, page])

  function camposVinculoPatch(): {
    usuarioEmpresaId: string | null
    usuarioCentroCustoId: string | null
  } {
    const vinculoId = acaoForm.responsavelVinculoId
    if (!vinculoId) {
      return { usuarioEmpresaId: null, usuarioCentroCustoId: null }
    }
    return escopoCentroCusto
      ? { usuarioCentroCustoId: vinculoId, usuarioEmpresaId: null }
      : { usuarioEmpresaId: vinculoId, usuarioCentroCustoId: null }
  }

  function abrirEditarAcao(item: PlanoAcaoMeItem) {
    setAcaoForm({
      descricao: item.descricao?.trim() ?? '',
      responsavel: nomeResponsavel(item),
      responsavelVinculoId: item.responsavelVinculo?.id?.trim() || null,
      prazo: isoParaDataDiaMesAno(item.prazo),
      status: statusInicialEdicao(item.tipo, item.status),
    })
    setModalAcao({ open: true, item })
  }

  async function submitAcao(e: FormEvent) {
    e.preventDefault()
    if (!modalAcao.item) return
    if (!acaoForm.responsavel.trim() || !acaoForm.prazo) {
      toast.warning('Preencha responsável e prazo.')
      return
    }
    if (descricaoEditavel(modalAcao.item.tipo) && !acaoForm.descricao.trim()) {
      toast.warning('Preencha a descrição da ação.')
      return
    }

    const rota = rotaMutacaoPlanoAcaoMe(modalAcao.item)
    if (!rota) {
      toast.danger('Edição não disponível para esta área.')
      return
    }

    setSalvando(true)
    try {
      const selecionouVinculo = Boolean(acaoForm.responsavelVinculoId)
      const body: Record<string, unknown> = {
        responsavel: selecionouVinculo ? null : acaoForm.responsavel.trim(),
        prazo: dataInputParaIso(acaoForm.prazo) || null,
        status: acaoForm.status,
        ...camposVinculoPatch(),
      }
      if (descricaoEditavel(modalAcao.item.tipo)) {
        body.descricao = acaoForm.descricao.trim()
      }

      await nextClient(rota, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      toast.success('Ação atualizada.')
      setModalAcao({ open: false, item: null })
      await carregar(page, { silencioso: true })
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao salvar ação'))
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarExclusao() {
    if (!itemParaExcluir) return
    const rota = rotaMutacaoPlanoAcaoMe(itemParaExcluir)
    if (!rota) {
      toast.danger('Exclusão não disponível para esta área.')
      return
    }

    setExcluindo(true)
    try {
      await nextClient(rota, { method: 'DELETE' })
      toast.success('Tarefa removida.')
      if (modalAcao.item?.id === itemParaExcluir.id) {
        setModalAcao({ open: false, item: null })
      }
      setItemParaExcluir(null)
      const paginaAtual = page
      const proximaPagina =
        itens.length === 1 && paginaAtual > 1 ? paginaAtual - 1 : paginaAtual
      if (proximaPagina !== paginaAtual) {
        setPage(proximaPagina)
      } else {
        await carregar(proximaPagina, { silencioso: true })
      }
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao remover ação'))
      throw err
    } finally {
      setExcluindo(false)
    }
  }

  const descricaoSomenteLeitura = !descricaoEditavel(modalAcao.item?.tipo ?? 'DOC_TRABALHISTA')
  const tipoModal = modalAcao.item?.tipo ?? 'DOC_TRABALHISTA'
  const opcoesStatus = opcoesStatusPorTipo(tipoModal)
  const statusSelectEhNr1 = tipoModal === 'NR1'

  return (
    <div className="w-full min-w-0 bg-white p-10">
      {anexar.input}
      <div className="mx-auto w-full min-w-0 max-w-[1240px] space-y-5">
        <header className="flex flex-col gap-4">
          <div className="flex min-w-0 flex-col items-start gap-4">
            <Image
              src="/betaProfileMan2.png"
              alt=""
              width={46}
              height={46}
              className="shrink-0 object-contain"
            />
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold text-black">Meus Planos de Ação</h1>
              <p className="max-w-xl text-[18px] leading-[1.2] text-black">
                Réguas de acompanhamento formais com rastreabilidade dos planos de ação
                estabelecidos com a minha responsabilidade.
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <AppLoading
            text="Carregando planos de ação..."
            className="flex w-full items-center justify-center gap-2 py-16"
            iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
          />
        ) : (
          <>
            {erro ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {erro}
                <button
                  type="button"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-red-800 underline"
                  onClick={() => void carregar(page)}
                >
                  <RefreshCw size={14} />
                  Tentar novamente
                </button>
              </div>
            ) : null}

            {!erro ? (
              <>
                <section className={`${cardClass} grid min-w-0 grid-cols-2 sm:grid-cols-5`}>
                  <ResumoItem valor={resumo.totalAcoes} label="Total de ações" destacado />
                  <ResumoItem
                    valor={resumo.acoesEmCurso}
                    label="Ações em curso"
                    divisorMobile
                    divisorDesktop
                  />
                  <ResumoItem
                    valor={resumo.acoesConcluidas}
                    label="Ações concluídas"
                    divisorDesktop
                  />
                  <ResumoItem
                    valor={resumo.acoesAtrasadas}
                    label="Ações atrasadas"
                    divisorMobile
                    divisorDesktop
                  />
                  <ResumoItem
                    valor={`${Math.round(resumo.progressoGeralPercentual)}%`}
                    label="Progresso geral do Plano"
                    destacado={resumo.progressoGeralPercentual > 0}
                    divisorDesktop
                    className="col-span-2 sm:col-span-1"
                  />
                </section>

                <section className="max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="max-w-full overflow-x-auto">
                    <table className="w-full min-w-[920px] table-fixed text-sm">
                      <colgroup>
                        <col className="w-[24%]" />
                        <col className="w-[20%]" />
                        <col className="w-[20%]" />
                        <col className="w-[12%]" />
                        <col className="w-[16%]" />
                        <col className="w-[8%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-slate-200 bg-white text-left text-xs font-semibold uppercase tracking-wide text-black">
                          <th className="px-4 py-3 sm:px-5">Ações</th>
                          <th className="px-4 py-3 text-center">Área</th>
                          <th className="px-4 py-3">Responsável</th>
                          <th className="px-3 py-3">Prazo</th>
                          <th className="px-3 py-3">Status</th>
                          <th className="px-3 py-3 sm:px-4">
                            <span className="sr-only">Ações da linha</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {itens.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                              Nenhuma ação sob sua responsabilidade.
                            </td>
                          </tr>
                        ) : (
                          itens.map((item) => {
                            const nome = nomeResponsavel(item)
                            return (
                              <tr
                                key={`${item.tipo}-${item.id}`}
                                className="border-b border-slate-100 last:border-0"
                              >
                                <td className="px-4 py-4 font-bold text-black sm:px-5">
                                  {item.descricao?.trim() || '—'}
                                </td>
                                <td className="px-4 py-4 text-center">
                                  <span className={BADGE_AREA_CLASS} title={item.area}>
                                    {item.area}
                                  </span>
                                </td>
                                <td className="px-4 py-4">
                                  {nome ? (
                                    <div className="flex min-w-0 items-center gap-2">
                                      <span
                                        className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                        style={{ backgroundColor: '#A78BFA' }}
                                        aria-hidden
                                      >
                                        {initialsFromName(nome)}
                                      </span>
                                      <span className="truncate text-black" title={nome}>
                                        {nome}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-slate-300">—</span>
                                  )}
                                </td>
                                <td className="px-3 py-4 text-black">
                                  {item.prazo ? formatarDataPtBR(item.prazo) : '—'}
                                </td>
                                <td className="px-3 py-4">
                                  {acaoSemStatusIniciado(item.status) ? (
                                    <button
                                      type="button"
                                      disabled={salvando || excluindo}
                                      onClick={() => abrirEditarAcao(item)}
                                      className={`${classesBadgeStatus(item.status)} hover:cursor-pointer disabled:opacity-50`}
                                      aria-label="Iniciar ação"
                                    >
                                      {labelBadgeStatus(item.status)}
                                    </button>
                                  ) : (
                                    <span className={classesBadgeStatus(item.status)}>
                                      {labelBadgeStatus(item.status)}
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-4 sm:px-4">
                                  <div className="flex items-center justify-end">
                                    <PlanoAcaoLinhaMenu
                                      disabled={salvando || excluindo || anexar.anexando}
                                      anexando={anexar.anexandoId === item.id}
                                      mostrarExcluir={podeExcluirPlano(item.tipo)}
                                      mostrarIrParaPagina={Boolean(hrefPaginaAcaoMe(item))}
                                      onEditar={() => abrirEditarAcao(item)}
                                      onExcluir={
                                        podeExcluirPlano(item.tipo)
                                          ? () => setItemParaExcluir(item)
                                          : undefined
                                      }
                                      onIrParaPagina={() => {
                                        const href = hrefPaginaAcaoMe(item)
                                        if (href) router.push(href)
                                      }}
                                      onAnexar={() =>
                                        anexar.solicitarAnexar(
                                          item.id,
                                          contextoPlanoAcaoMe(item.tipo),
                                        )
                                      }
                                    />
                                  </div>
                                </td>
                              </tr>
                            )
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {totalPages > 1 ? (
                  <PaginationControls
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                ) : null}
              </>
            ) : null}
          </>
        )}
      </div>

      <Modal
        isOpen={modalAcao.open}
        onOpenChange={(open) => {
          if (!open && !salvando) setModalAcao({ open: false, item: null })
        }}
      >
        <Modal.Backdrop>
          <Modal.Container className="overflow-visible">
            <Modal.Dialog className="w-full max-w-lg overflow-visible rounded-xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:p-7">
              <div className="flex items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <Pencil className="size-5 text-slate-500" aria-hidden />
                </div>
              </div>

              <div className="mt-2 min-w-0">
                <h3 className="text-[20px] font-bold leading-snug text-slate-900">
                  Editar plano de ação 👋
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-700 sm:text-sm">
                  Atualize informações do plano de ação.
                </p>
              </div>

              <form className="mt-3 space-y-4" onSubmit={(e) => void submitAcao(e)}>
                <div>
                  <label
                    htmlFor="me-acao-descricao"
                    className="text-sm font-medium text-slate-900"
                  >
                    Descrição da ação
                    {!descricaoSomenteLeitura ? (
                      <span className="text-red-500"> *</span>
                    ) : null}
                  </label>
                  <input
                    id="me-acao-descricao"
                    disabled={descricaoSomenteLeitura}
                    readOnly={descricaoSomenteLeitura}
                    placeholder="Descrição da ação"
                    className={
                      descricaoSomenteLeitura
                        ? 'mt-1.5 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 py-2.5 pl-3 pr-10 text-sm text-slate-500 outline-none'
                        : `mt-1.5 ${modalInputClass}`
                    }
                    value={acaoForm.descricao}
                    onChange={(e) =>
                      setAcaoForm((f) => ({ ...f, descricao: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label
                    htmlFor="me-acao-responsavel"
                    className="text-sm font-medium text-slate-900"
                  >
                    Responsável <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoResponsavelAcao
                      id="me-acao-responsavel"
                      required
                      className={modalInputClass}
                      opcoes={vinculos}
                      value={acaoForm.responsavel}
                      vinculoSelecionado={acaoForm.responsavelVinculoId != null}
                      onChange={(responsavel, responsavelVinculoId) =>
                        setAcaoForm((f) => ({ ...f, responsavel, responsavelVinculoId }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="me-acao-prazo" className="text-sm font-medium text-slate-900">
                    Prazo <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoDataDiaMesAno
                      id="me-acao-prazo"
                      required
                      className={modalInputClass}
                      value={acaoForm.prazo}
                      onChange={(prazo) => setAcaoForm((f) => ({ ...f, prazo }))}
                    />
                  </div>
                </div>

                <RadioPopoverSelect
                  id="me-acao-status"
                  label="Status"
                  value={
                    statusSelectEhNr1
                      ? (acaoForm.status ?? 'EM_CURSO')
                      : (acaoForm.status ?? '')
                  }
                  onChange={(status) =>
                    setAcaoForm((f) => ({
                      ...f,
                      status: statusSelectEhNr1
                        ? (status as StatusPlanoAcaoAcao)
                        : status === ''
                          ? null
                          : (status as StatusPlanoAcaoAcao),
                    }))
                  }
                  options={opcoesStatus}
                  placeholder="Selecione o status"
                  popoverTitle="Status"
                  popoverHint="Defina o status da ação."
                  triggerClassName={modalInputClass}
                />

                <button
                  type="submit"
                  disabled={!podeSalvarAcao || salvando}
                  className="mt-2 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:cursor-pointer disabled:cursor-not-allowed disabled:bg-[#c4c4c4] disabled:text-white"
                  style={podeSalvarAcao && !salvando ? { backgroundColor: '#000000' } : undefined}
                >
                  {salvando ? 'Salvando…' : 'Salvar'}
                </button>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <AppConfirmModal
        isOpen={!!itemParaExcluir}
        onOpenChange={(open) => {
          if (!open && !excluindo) setItemParaExcluir(null)
        }}
        icon={TriangleAlert}
        title="Apagar tarefa"
        description={
          <>
            Deseja mesmo apagar esta tarefa?
            <br />
            Esta ação é permanente.
          </>
        }
        confirmText="Apagar tarefa"
        pendingText="Apagando…"
        confirmStyle={{
          backgroundColor: '#000000',
          padding: '24px 24px',
          fontWeight: '600',
        }}
        onConfirm={confirmarExclusao}
      />
    </div>
  )
}

function ResumoItem({
  valor,
  label,
  destacado = false,
  divisorMobile = false,
  divisorDesktop = false,
  className = '',
}: {
  valor: number | string
  label: string
  destacado?: boolean
  divisorMobile?: boolean
  divisorDesktop?: boolean
  className?: string
}) {
  const numero = typeof valor === 'number' ? valor : parseInt(String(valor), 10)
  const ativo = destacado || (typeof valor === 'number' ? valor > 0 : numero > 0)

  return (
    <div
      className={`relative flex flex-col items-center justify-center px-3 py-6 text-center sm:py-7 ${className}`}
    >
      {divisorMobile ? (
        <span
          className="pointer-events-none absolute bottom-5 left-0 top-5 w-px bg-slate-200/90 sm:hidden"
          aria-hidden
        />
      ) : null}
      {divisorDesktop ? (
        <span
          className="pointer-events-none absolute bottom-5 left-0 top-5 hidden w-px bg-slate-200/90 sm:block"
          aria-hidden
        />
      ) : null}
      <p
        className={`text-2xl font-bold leading-none sm:text-[28px] ${ativo ? 'text-slate-900' : 'text-slate-300'
          }`}
      >
        {valor}
      </p>
      <p className="mt-2 text-[11px] leading-tight text-slate-500 sm:text-xs">{label}</p>
    </div>
  )
}
