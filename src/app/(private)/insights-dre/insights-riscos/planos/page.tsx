'use client'

import Image from 'next/image'
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useCookies } from 'react-cookie'
import { Pencil, RefreshCw, Trash2, TriangleAlert } from 'lucide-react'
import { Modal, toast } from '@heroui/react'
import { colors } from '@/app/colors'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import RadioPopoverSelect from '@/app/components/ui/radioPopoverSelect'
import CampoDataDiaMesAno from '@/app/(private)/relatorio/[questionarioId]/planos/campoDataDiaMesAno'
import CampoResponsavelAcao from '@/app/(private)/relatorio/[questionarioId]/planos/campoResponsavelAcao'
import {
  acaoSemStatusIniciado,
  classesBadgeOrigem,
  classesBadgeStatus,
  dataInputParaIso,
  dataRevisaoValida,
  extrairData,
  formatarDataPtBR,
  isoParaDataDiaMesAno,
  labelBadgeStatus,
  OPCOES_STATUS_ACAO,
} from '@/app/(private)/relatorio/[questionarioId]/planos/planosUtils'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'
import type {
  ApiSuccess,
  PlanoAcaoInsightsRiscos,
  PlanoAcaoInsightsRiscosListResponse,
  PlanoAcaoInsightsRiscosPatchBody,
  ResumoPlanoAcaoInsightsRiscos,
} from '@/types/api/insights-riscos-plano-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

const cardClass =
  'rounded-xl border border-slate-200/80 bg-[#F5F5F5] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'

const modalInputClass =
  'w-full rounded-lg border border-[#1DA1F2]/70 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

const RESUMO_VAZIO: ResumoPlanoAcaoInsightsRiscos = {
  totalAcoes: 0,
  acoesEmCurso: 0,
  acoesConcluidas: 0,
  acoesAtrasadas: 0,
  progressoGeralPercentual: 0,
}

function nomeResponsavelPlano(plano: PlanoAcaoInsightsRiscos): string {
  return plano.responsavelVinculo?.nome?.trim() || plano.responsavel?.trim() || ''
}

export default function PlanosInsightsRiscosPage() {
  const [cookies] = useCookies(['token'])
  const escopoCentroCusto = useMemo(
    () => Boolean(getUserClaimsFromToken(cookies.token).centroCustoId),
    [cookies.token],
  )

  const [planos, setPlanos] = useState<PlanoAcaoInsightsRiscos[]>([])
  const [resumo, setResumo] = useState<ResumoPlanoAcaoInsightsRiscos>(RESUMO_VAZIO)
  const [vinculos, setVinculos] = useState<AcessoVinculo[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [modalAcao, setModalAcao] = useState<{
    open: boolean
    plano: PlanoAcaoInsightsRiscos | null
  }>({ open: false, plano: null })
  const [planoParaExcluir, setPlanoParaExcluir] = useState<PlanoAcaoInsightsRiscos | null>(null)
  const [acaoForm, setAcaoForm] = useState({
    descricao: '',
    responsavel: '',
    responsavelVinculoId: null as string | null,
    prazo: '',
    status: null as StatusPlanoAcaoAcao | null,
  })

  const podeSalvarAcao = useMemo(
    () => Boolean(acaoForm.responsavel.trim() && dataRevisaoValida(acaoForm.prazo)),
    [acaoForm],
  )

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

  const carregarPlanos = useCallback(async (opts?: { silencioso?: boolean }) => {
    if (!opts?.silencioso) setLoading(true)
    setErro(null)
    try {
      // Ensure: cria planos na 1ª vez a partir dos alertas regulatórios
      const dataReferencia = encodeURIComponent(dataEmissaoRelatorioHoje())
      try {
        await nextClient(`/api/questionario/insights-riscos?dataReferencia=${dataReferencia}`)
      } catch {
        // 404 (sem questionário) ou falha no ensure — segue para listar planos
      }

      const raw = await nextClient<
        PlanoAcaoInsightsRiscosListResponse | ApiSuccess<PlanoAcaoInsightsRiscosListResponse>
      >('/api/questionario/insights-riscos/plano-acao')
      const payload = extrairData(raw)
      setPlanos(Array.isArray(payload?.planos) ? payload.planos : [])
      setResumo(payload?.resumo ?? RESUMO_VAZIO)
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar os planos de ação'))
      setPlanos([])
      setResumo(RESUMO_VAZIO)
    } finally {
      if (!opts?.silencioso) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void carregarVinculos()
    void carregarPlanos()
  }, [carregarVinculos, carregarPlanos])

  function camposVinculoPatch(): Pick<
    PlanoAcaoInsightsRiscosPatchBody,
    'usuarioEmpresaId' | 'usuarioCentroCustoId'
  > {
    const vinculoId = acaoForm.responsavelVinculoId
    if (!vinculoId) {
      return { usuarioEmpresaId: null, usuarioCentroCustoId: null }
    }
    return escopoCentroCusto
      ? { usuarioCentroCustoId: vinculoId, usuarioEmpresaId: null }
      : { usuarioEmpresaId: vinculoId, usuarioCentroCustoId: null }
  }

  function abrirEditarAcao(plano: PlanoAcaoInsightsRiscos) {
    const responsavel = nomeResponsavelPlano(plano)
    setAcaoForm({
      descricao: plano.descricao?.trim() ?? '',
      responsavel,
      responsavelVinculoId: plano.responsavelVinculo?.id?.trim() || null,
      prazo: isoParaDataDiaMesAno(plano.prazo),
      status: plano.status === 'ATRASADA' ? 'EM_CURSO' : plano.status ?? null,
    })
    setModalAcao({ open: true, plano })
  }

  async function submitAcao(e: FormEvent) {
    e.preventDefault()
    if (!modalAcao.plano) return
    if (!acaoForm.responsavel.trim() || !acaoForm.prazo) {
      toast.warning('Preencha responsável e prazo.')
      return
    }

    setSalvando(true)
    try {
      const selecionouVinculo = Boolean(acaoForm.responsavelVinculoId)
      const body: PlanoAcaoInsightsRiscosPatchBody = {
        responsavel: selecionouVinculo ? null : acaoForm.responsavel.trim(),
        prazo: dataInputParaIso(acaoForm.prazo) || null,
        status: acaoForm.status,
        ...camposVinculoPatch(),
      }
      await nextClient<PlanoAcaoInsightsRiscos | ApiSuccess<PlanoAcaoInsightsRiscos>>(
        `/api/questionario/insights-riscos/plano-acao/${encodeURIComponent(modalAcao.plano.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(body),
        },
      )
      toast.success('Ação atualizada.')
      setModalAcao({ open: false, plano: null })
      await carregarPlanos({ silencioso: true })
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao salvar ação'))
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarExclusaoAcao() {
    if (!planoParaExcluir) return
    try {
      await nextClient(
        `/api/questionario/insights-riscos/plano-acao/${encodeURIComponent(planoParaExcluir.id)}`,
        { method: 'DELETE' },
      )
      toast.success('Tarefa removida.')
      if (modalAcao.plano?.id === planoParaExcluir.id) {
        setModalAcao({ open: false, plano: null })
      }
      await carregarPlanos({ silencioso: true })
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao remover ação'))
      throw err
    }
  }

  return (
    <div className="w-full min-w-0 bg-white p-4 sm:p-6">
      <div className="mx-auto w-full min-w-0 max-w-[1240px] space-y-5">
        <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col items-start gap-4">
            <Image
              src="/betaProfileMan2.png"
              alt=""
              width={46}
              height={46}
              className="shrink-0 object-contain"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-[29px]">Planos de Ação</h1>
              <p className="mt-1 max-w-3xl text-sm leading-[1.2] text-slate-600 sm:text-[18px]">
                Réguas de acompanhamento formais com rastreabilidade dos planos de ação estabelecidos
                em <span className="font-bold">Insights e Riscos.</span>
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <AppLoading
            text="Carregando plano de ação..."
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
                  onClick={() => void carregarPlanos()}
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
                    <table className="w-full min-w-[720px] table-fixed text-sm">
                      <colgroup>
                        <col className="w-[38%]" />
                        <col className="w-[10%]" />
                        <col className="w-[22%]" />
                        <col className="w-[12%]" />
                        <col className="w-[18%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-slate-200 bg-white text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <th className="px-4 py-3 sm:px-5">Ações</th>
                          <th className="px-3 py-3 text-center">Origem</th>
                          <th className="px-3 py-3">Responsável</th>
                          <th className="px-3 py-3">Prazo</th>
                          <th className="px-4 py-3 sm:px-5">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {planos.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                              Nenhuma ação cadastrada.
                            </td>
                          </tr>
                        ) : (
                          planos.map((plano) => {
                            const nomeResponsavel = nomeResponsavelPlano(plano)
                            const veioDaLista = Boolean(plano.responsavelVinculo?.id)
                            return (
                              <tr
                                key={plano.id}
                                className="border-b border-slate-100 last:border-0"
                              >
                                <td className="px-4 py-4 font-medium text-slate-900 sm:px-5">
                                  {plano.descricao?.trim() || '—'}
                                </td>
                                <td className="px-3 py-4 text-center">
                                  <span className={classesBadgeOrigem(plano.origem)}>
                                    {plano.origem}
                                  </span>
                                </td>
                                <td className="px-3 py-4">
                                  {nomeResponsavel ? (
                                    <span
                                      style={{
                                        color: veioDaLista ? colors.blueButton : colors.black,
                                      }}
                                    >
                                      {nomeResponsavel}
                                    </span>
                                  ) : (
                                    <span className="text-slate-300">Responsável</span>
                                  )}
                                </td>
                                <td className="px-3 py-4">
                                  {plano.prazo != null && plano.prazo !== '' ? (
                                    <span className="text-slate-700">
                                      {formatarDataPtBR(plano.prazo)}
                                    </span>
                                  ) : (
                                    <span className="text-slate-300">DD/MM/AAAA</span>
                                  )}
                                </td>
                                <td className="px-4 py-4 sm:px-5">
                                  <div className="flex items-center justify-between gap-2">
                                    {acaoSemStatusIniciado(plano.status) ? (
                                      <button
                                        type="button"
                                        disabled={salvando}
                                        onClick={() => abrirEditarAcao(plano)}
                                        className={`${classesBadgeStatus(plano.status)} hover:cursor-pointer disabled:opacity-50`}
                                        aria-label="Iniciar ação"
                                      >
                                        {labelBadgeStatus(plano.status)}
                                      </button>
                                    ) : (
                                      <span className={classesBadgeStatus(plano.status)}>
                                        {labelBadgeStatus(plano.status)}
                                      </span>
                                    )}
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        aria-label="Editar ação"
                                        disabled={salvando}
                                        onClick={() => abrirEditarAcao(plano)}
                                        className="rounded p-1 text-slate-500 hover:cursor-pointer hover:bg-slate-100 disabled:opacity-50"
                                      >
                                        <Pencil className="size-4" aria-hidden />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label="Excluir ação"
                                        disabled={salvando}
                                        onClick={() => setPlanoParaExcluir(plano)}
                                        className="rounded p-1 text-slate-500 hover:cursor-pointer hover:bg-slate-100 disabled:opacity-50"
                                      >
                                        <Trash2 className="size-4" aria-hidden />
                                      </button>
                                    </div>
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
              </>
            ) : null}
          </>
        )}
      </div>

      <Modal
        isOpen={modalAcao.open}
        onOpenChange={(open) => {
          if (!open && !salvando) setModalAcao({ open: false, plano: null })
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
                    htmlFor="acao-descricao-editar"
                    className="text-sm font-medium text-slate-900"
                  >
                    Descrição da ação
                  </label>
                  <input
                    id="acao-descricao-editar"
                    disabled
                    readOnly
                    placeholder="Descrição da ação"
                    className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 py-2.5 pl-3 pr-10 text-sm text-slate-500 outline-none"
                    value={acaoForm.descricao}
                  />
                </div>

                <div>
                  <label
                    htmlFor="acao-responsavel-editar"
                    className="text-sm font-medium text-slate-900"
                  >
                    Responsável <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoResponsavelAcao
                      id="acao-responsavel-editar"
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
                  <label htmlFor="acao-prazo-editar" className="text-sm font-medium text-slate-900">
                    Prazo <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoDataDiaMesAno
                      id="acao-prazo-editar"
                      required
                      className={modalInputClass}
                      value={acaoForm.prazo}
                      onChange={(prazo) => setAcaoForm((f) => ({ ...f, prazo }))}
                    />
                  </div>
                </div>

                <RadioPopoverSelect
                  id="acao-status-editar"
                  label="Status"
                  value={acaoForm.status ?? ''}
                  onChange={(status) =>
                    setAcaoForm((f) => ({
                      ...f,
                      status: status === '' ? null : (status as StatusPlanoAcaoAcao),
                    }))
                  }
                  options={[
                    { value: '', label: 'NÃO INICIADA' },
                    ...OPCOES_STATUS_ACAO.map((opcao) => ({
                      value: opcao.valor,
                      label: opcao.label,
                    })),
                  ]}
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
        isOpen={!!planoParaExcluir}
        onOpenChange={(open) => {
          if (!open) setPlanoParaExcluir(null)
        }}
        icon={TriangleAlert}
        title="Apagar tarefa"
        description={
          <>
            Deseja mesmo apagar esta tarefa?
            <br />
            Ela será removida da listagem.
          </>
        }
        confirmText="Apagar tarefa"
        pendingText="Apagando…"
        confirmStyle={{
          backgroundColor: '#000000',
          padding: '24px 24px',
          fontWeight: '600',
        }}
        onConfirm={confirmarExclusaoAcao}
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
        className={`text-2xl font-bold leading-none sm:text-[28px] ${
          ativo ? 'text-slate-900' : 'text-slate-300'
        }`}
      >
        {valor}
      </p>
      <p className="mt-2 text-[11px] leading-tight text-slate-500 sm:text-xs">{label}</p>
    </div>
  )
}
