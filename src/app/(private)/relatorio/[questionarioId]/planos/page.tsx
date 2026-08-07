'use client'

import Image from 'next/image'
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Check, Download, Info, Loader2, Pencil, Plus, RefreshCw, Trash2, TriangleAlert } from 'lucide-react'
import { Modal, toast } from '@heroui/react'
import { colors } from '@/app/colors'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import RadioPopoverSelect from '@/app/components/ui/radioPopoverSelect'
import CampoDataDiaMesAno from './campoDataDiaMesAno'
import CampoResponsavelAcao from './campoResponsavelAcao'
import { nextClient } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import { nomeArquivoPdfRelatorio } from '@/app/(private)/relatorio/relatorioPaths'
import {
  parseQuestionarioSituacao,
  QuestionarioSituacao,
} from '@/types/questionario-situacao'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'
import type {
  PlanoAcaoAcaoPatchBody,
  PlanoAcaoAcaoPostBody,
  PlanoAcaoComunicacaoPostBody,
  PlanoAcaoGetResponse,
  PlanoAcaoRevisaoPatchBody,
} from '@/types/api/plano-acao'
import type { CanalComunicacaoPlanoAcao } from '@/types/models/canal-comunicacao-plano-acao'
import type { PeriodicidadeRevisaoPlano } from '@/types/models/periodicidade-revisao-plano'
import type { PlanoAcaoAcao } from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'
import { useCookies } from 'react-cookie'
import {
  calcularProximaRevisaoIso,
  dataDiaMesAnoParaIso,
  dataInputParaIso,
  dataRevisaoValida,
  extrairData,
  formatarDataPtBR,
  formatarTimestamp,
  formatDateInput,
  isoParaDataDiaMesAno,
  acaoSemStatusIniciado,
  classesBadgeOrigem,
  classesBadgeStatus,
  labelBadgeStatus,
  labelPeriodicidade,
  nomeResponsavelAcao,
  OPCOES_PERIODICIDADE_REVISAO,
  OPCOES_STATUS_ACAO,
} from './planosUtils'

const cardClass =
  'rounded-xl border border-slate-200/80 bg-[#F5F5F5] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'

function BotaoPrimario({
  children,
  onClick,
  disabled,
  type = 'button',
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      data-pdf-exclude
      className="inline-flex shrink-0 items-center justify-center rounded-md px-3 py-2 text-sm font-semibold text-white transition-opacity hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      style={{ backgroundColor: colors.blueButton }}
    >
      {children}
    </button>
  )
}

const MAX_DESC_COMUNICACAO = 1000

const modalComunicacaoInputClass =
  'w-full rounded-lg border border-[#1DA1F2]/70 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

export default function RelatorioPlanosPage() {
  const params = useParams()
  const router = useRouter()
  const [cookies] = useCookies(['token'])
  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )
  /** Centro de custo tem precedência: o JWT de perfil por centro traz `centroCustoId`. */
  const escopoCentroCusto = useMemo(
    () => Boolean(getUserClaimsFromToken(cookies.token).centroCustoId),
    [cookies.token],
  )

  const [dados, setDados] = useState<PlanoAcaoGetResponse | null>(null)
  const [loadingPlano, setLoadingPlano] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [semPlano, setSemPlano] = useState(false)
  const [canais, setCanais] = useState<CanalComunicacaoPlanoAcao[]>([])
  const [vinculos, setVinculos] = useState<AcessoVinculo[]>([])
  const [salvando, setSalvando] = useState(false)

  const [modalComunicacao, setModalComunicacao] = useState(false)
  const [modalRevisao, setModalRevisao] = useState(false)
  const [modalAcao, setModalAcao] = useState<{ open: boolean; acao: PlanoAcaoAcao | null }>({
    open: false,
    acao: null,
  })
  const [acaoParaExcluir, setAcaoParaExcluir] = useState<PlanoAcaoAcao | null>(null)
  const [modalInfoAcoes, setModalInfoAcoes] = useState(false)
  const [gerandoPdf, setGerandoPdf] = useState(false)
  const planoPdfRef = useRef<HTMLDivElement>(null)

  const [comunicacaoForm, setComunicacaoForm] = useState({
    dataComunicacao: '',
    canalComunicacaoPlanoAcaoId: '',
    descricao: '',
  })
  const [comunicacaoConfirmada, setComunicacaoConfirmada] = useState(false)
  const [canalSelectAberto, setCanalSelectAberto] = useState(false)
  const [revisaoForm, setRevisaoForm] = useState<{
    periodicidadeRevisao: PeriodicidadeRevisaoPlano | ''
    proximaRevisao: string
  }>({ periodicidadeRevisao: '', proximaRevisao: '' })
  const [acaoForm, setAcaoForm] = useState({
    descricao: '',
    origem: 'MANUAL' as 'AUTO' | 'MANUAL',
    responsavel: '',
    responsavelVinculoId: null as string | null,
    prazo: '',
    status: null as PlanoAcaoAcao['status'],
  })

  const planoId = dados?.plano?.id ?? null
  const loading = loadingPlano

  const podeSalvarComunicacao = useMemo(
    () =>
      Boolean(
        dataRevisaoValida(comunicacaoForm.dataComunicacao) &&
        comunicacaoForm.canalComunicacaoPlanoAcaoId &&
        comunicacaoForm.descricao.trim() &&
        comunicacaoConfirmada,
      ),
    [comunicacaoForm, comunicacaoConfirmada],
  )

  const podeSalvarAcao = useMemo(
    () =>
      Boolean(
        acaoForm.descricao.trim() &&
        acaoForm.responsavel.trim() &&
        dataRevisaoValida(acaoForm.prazo),
      ),
    [acaoForm],
  )

  const podeSalvarAcaoCriar = useMemo(
    () => podeSalvarAcao && acaoForm.status != null,
    [podeSalvarAcao, acaoForm.status],
  )

  useEffect(() => {
    if (!modalComunicacao) return
    setComunicacaoConfirmada(false)
    setComunicacaoForm({ dataComunicacao: '', canalComunicacaoPlanoAcaoId: '', descricao: '' })
  }, [modalComunicacao])

  const carregarPlano = useCallback(async () => {
    if (!questionarioId) return
    setLoadingPlano(true)
    setErro(null)
    setSemPlano(false)
    try {
      const raw = await nextClient<PlanoAcaoGetResponse | { data: PlanoAcaoGetResponse }>(
        `/api/plano-acao/questionario/${encodeURIComponent(questionarioId)}`,
      )
      const payload = extrairData(raw)
      if (!payload?.plano?.id) {
        setSemPlano(true)
        setDados(null)
        return
      }
      setDados(payload)
      setRevisaoForm({
        periodicidadeRevisao: payload.plano.periodicidadeRevisao ?? '',
        proximaRevisao: formatDateInput(payload.plano.proximaRevisao),
      })
    } catch (e) {
      const msg = extrairMensagemErro(e, 'Erro ao carregar plano de ação')
      if (msg.toLowerCase().includes('não encontrado') || msg.toLowerCase().includes('nao encontrado')) {
        setSemPlano(true)
        setErro(null)
      } else {
        setErro(msg)
      }
      setDados(null)
    } finally {
      setLoadingPlano(false)
    }
  }, [questionarioId])

  const carregarCanais = useCallback(async () => {
    try {
      const raw = await nextClient<
        CanalComunicacaoPlanoAcao[] | { data: CanalComunicacaoPlanoAcao[] }
      >('/api/plano-acao/canais-comunicacao')
      const lista = extrairData(raw)
      setCanais(Array.isArray(lista) ? lista.filter((c) => c.ativo !== false) : [])
    } catch {
      setCanais([])
    }
  }, [])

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

  useEffect(() => {
    if (!questionarioId) return
    void carregarCanais()
    void carregarVinculos()
    void carregarPlano()
  }, [questionarioId, carregarPlano, carregarCanais, carregarVinculos])

  const statusQuestionario = dados?.questionario?.status

  const bloquearNaoFinalizado =
    !loading &&
    !erro &&
    !semPlano &&
    statusQuestionario != null &&
    parseQuestionarioSituacao(statusQuestionario) !== QuestionarioSituacao.Finalizado

  useEffect(() => {
    if (!bloquearNaoFinalizado) return
    toast.warning('O relatório só fica disponível após o questionário ser finalizado.')
    router.replace('/home')
  }, [bloquearNaoFinalizado, router])

  async function recarregarAposMutacao() {
    await carregarPlano()
  }

  async function submitComunicacao(e: FormEvent) {
    e.preventDefault()
    if (!planoId) return
    if (!podeSalvarComunicacao) {
      toast.warning('Preencha todos os campos e confirme o registro.')
      return
    }
    const dataComunicacaoIso = dataDiaMesAnoParaIso(comunicacaoForm.dataComunicacao)
    if (!dataComunicacaoIso) {
      toast.warning('Informe uma data válida no formato DD/MM/AAAA.')
      return
    }
    setSalvando(true)
    try {
      const body: PlanoAcaoComunicacaoPostBody = {
        dataComunicacao: dataComunicacaoIso,
        canalComunicacaoPlanoAcaoId: comunicacaoForm.canalComunicacaoPlanoAcaoId,
        descricao: comunicacaoForm.descricao.trim(),
      }
      await nextClient(`/api/plano-acao/${encodeURIComponent(planoId)}/comunicacao`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
      toast.success('Comunicação registrada.')
      setModalComunicacao(false)
      setComunicacaoConfirmada(false)
      setComunicacaoForm({ dataComunicacao: '', canalComunicacaoPlanoAcaoId: '', descricao: '' })
      await recarregarAposMutacao()
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao registrar comunicação'))
    } finally {
      setSalvando(false)
    }
  }

  function abrirModalRevisao() {
    const periodicidadeSalva = dados?.plano?.periodicidadeRevisao
    setRevisaoForm({
      periodicidadeRevisao: periodicidadeSalva ?? 'ANUAL',
      proximaRevisao:
        periodicidadeSalva === 'PERSONALIZADA'
          ? isoParaDataDiaMesAno(dados?.plano?.proximaRevisao)
          : '',
    })
    setModalRevisao(true)
  }

  async function submitRevisao(e: FormEvent) {
    e.preventDefault()
    if (!planoId) return
    if (revisaoForm.periodicidadeRevisao === 'PERSONALIZADA') {
      if (!revisaoForm.proximaRevisao.trim()) {
        toast.warning('Informe a data da próxima revisão.')
        return
      }
      if (!dataRevisaoValida(revisaoForm.proximaRevisao)) {
        toast.warning('Informe uma data válida no formato DD/MM/AAAA.')
        return
      }
    }
    setSalvando(true)
    try {
      const proximaRevisaoIso =
        revisaoForm.periodicidadeRevisao === 'PERSONALIZADA'
          ? dataDiaMesAnoParaIso(revisaoForm.proximaRevisao)
          : revisaoForm.periodicidadeRevisao
            ? calcularProximaRevisaoIso(revisaoForm.periodicidadeRevisao)
            : null
      const body: PlanoAcaoRevisaoPatchBody = {
        periodicidadeRevisao: revisaoForm.periodicidadeRevisao || null,
        proximaRevisao: proximaRevisaoIso,
      }
      await nextClient(`/api/plano-acao/${encodeURIComponent(planoId)}/revisao`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      toast.success('Revisão configurada.')
      setModalRevisao(false)
      await recarregarAposMutacao()
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao configurar revisão'))
    } finally {
      setSalvando(false)
    }
  }

  function abrirNovaAcao() {
    setAcaoForm({
      descricao: '',
      origem: 'MANUAL',
      responsavel: '',
      responsavelVinculoId: null,
      prazo: '',
      status: null,
    })
    setModalAcao({ open: true, acao: null })
  }

  function abrirEditarAcao(acao: PlanoAcaoAcao) {
    setAcaoForm({
      descricao: acao.descricao?.trim() ?? '',
      origem: acao.origem,
      responsavel: nomeResponsavelAcao(acao),
      /** Mesmo id de `/acesso/vinculos` — pré-seleciona a opção no combobox. */
      responsavelVinculoId: acao.responsavelVinculo?.id?.trim() || null,
      prazo: isoParaDataDiaMesAno(acao.prazo),
      status: acao.status === 'ATRASADA' ? 'EM_CURSO' : acao.status ?? 'EM_CURSO',
    })
    setModalAcao({ open: true, acao })
  }

  /** POST: só inclui o id quando o responsável veio da lista. */
  function camposVinculoPost(): Pick<
    PlanoAcaoAcaoPostBody,
    'usuarioEmpresaId' | 'usuarioCentroCustoId'
  > {
    const vinculoId = acaoForm.responsavelVinculoId
    if (!vinculoId) return {}
    return escopoCentroCusto
      ? { usuarioCentroCustoId: vinculoId }
      : { usuarioEmpresaId: vinculoId }
  }

  /**
   * PATCH: id quando selecionado na lista; `null` remove o vínculo (texto livre).
   * Sempre zera o campo do outro escopo para não deixar vínculo residual.
   */
  function camposVinculoPatch(): Pick<
    PlanoAcaoAcaoPatchBody,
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

  async function submitAcao(e: FormEvent) {
    e.preventDefault()
    if (!planoId) return
    if (!acaoForm.descricao.trim() || !acaoForm.responsavel.trim() || !acaoForm.prazo) {
      toast.warning('Preencha descrição, responsável e prazo.')
      return
    }
    if (!modalAcao.acao && acaoForm.status == null) {
      toast.warning('Selecione o status da ação.')
      return
    }
    setSalvando(true)
    try {
      const prazoIso = dataInputParaIso(acaoForm.prazo)
      const selecionouVinculo = Boolean(acaoForm.responsavelVinculoId)
      const responsavel = selecionouVinculo ? null : acaoForm.responsavel.trim()
      if (modalAcao.acao) {
        const acaoId = modalAcao.acao.id
        const body: PlanoAcaoAcaoPatchBody = {
          descricao: acaoForm.descricao.trim(),
          responsavel,
          prazo: prazoIso,
          status: acaoForm.status,
          ...camposVinculoPatch(),
        }
        await nextClient(`/api/plano-acao/acoes/${encodeURIComponent(acaoId)}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        })
        toast.success('Ação atualizada.')
      } else {
        const body: PlanoAcaoAcaoPostBody = {
          descricao: acaoForm.descricao.trim(),
          origem: acaoForm.origem,
          responsavel,
          prazo: prazoIso,
          status: acaoForm.status!,
          ...camposVinculoPost(),
        }
        await nextClient(`/api/plano-acao/${encodeURIComponent(planoId)}/acoes`, {
          method: 'POST',
          body: JSON.stringify(body),
        })
        toast.success('Ação criada.')
      }
      setModalAcao({ open: false, acao: null })
      await recarregarAposMutacao()
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao salvar ação'))
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarExclusaoAcao() {
    if (!acaoParaExcluir) return
    try {
      await nextClient(`/api/plano-acao/acoes/${encodeURIComponent(acaoParaExcluir.id)}`, {
        method: 'DELETE',
      })
      toast.success('Tarefa removida.')
      if (modalAcao.acao?.id === acaoParaExcluir.id) {
        setModalAcao({ open: false, acao: null })
      }
      await recarregarAposMutacao()
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao remover ação'))
      throw err
    }
  }

  const comunicacao = dados?.plano?.comunicacao ?? null

  const canaisSelect = useMemo(() => {
    const map = new Map<string, CanalComunicacaoPlanoAcao>()
    for (const c of canais) map.set(c.id, c)
    const ch = comunicacao?.canalComunicacaoPlanoAcao
    if (ch?.id && !map.has(ch.id)) {
      map.set(ch.id, {
        id: ch.id,
        nome: ch.nome,
        ativo: true,
        ordem: null,
        createdAt: new Date(),
        updatedAt: null,
        createdBy: null,
        updatedBy: null,
      })
    }
    return [...map.values()]
  }, [canais, comunicacao])

  if (bloquearNaoFinalizado) {
    return <div className="min-h-dvh w-full bg-white" aria-hidden />
  }

  const plano = dados?.plano
  const resumo = dados?.resumo
  const acoes = plano?.acoes ?? []

  async function baixarPdf() {
    if (!planoPdfRef.current || gerandoPdf || !plano) return
    setGerandoPdf(true)
    try {
      await baixarElementoComoPdfA4(
        planoPdfRef.current,
        nomeArquivoPdfRelatorio('planos', undefined, questionarioId),
      )
      toast.success('PDF baixado.')
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao gerar o PDF'))
    } finally {
      setGerandoPdf(false)
    }
  }

  return (
    <div className="w-full min-w-0 bg-white p-4 sm:p-6">
      <div className="mx-auto w-full min-w-0 max-w-[1240px] space-y-5">
        {loading ? (
          <>
            <AppLoading
              text="Carregando plano de ação..."
              className="flex w-full items-center justify-center gap-2 py-16"
              iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
            />
          </>
        ) : (
          <div ref={planoPdfRef} className="space-y-5">
            <CabecalhoPlanos
              onBaixarPdf={() => void baixarPdf()}
              gerandoPdf={gerandoPdf}
              desabilitarPdf={!plano || !!erro || semPlano}
            />

            {erro ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {erro}
                <button
                  type="button"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-red-800 underline"
                  onClick={() => void carregarPlano()}
                >
                  <RefreshCw size={14} />
                  Tentar novamente
                </button>
              </div>
            ) : null}

            {semPlano && !erro ? (
              <p className="text-sm text-slate-600">
                Nenhum plano de ação vinculado a este questionário.
              </p>
            ) : null}

            {!erro && dados && plano && resumo ? (
              <>
                <div
                  data-pdf-grid="planos-paineis-topo"
                  className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-stretch"
                >
                  <section className={`${cardClass} flex min-w-0 flex-col sm:p-6 lg:h-full`}>
                    <div className="flex flex-col pb-3 lg:min-h-0 lg:flex-1">
                      <PainelCabecalho
                        titulo="Comunicação aos colaboradores"
                        descricao="A NR1 exige que os resultados da avaliação de Riscos sejam comunicados aos colaboradores. Registre como e quando essa comunicação foi feita."
                        botaoLabel="Registrar"
                        botaoRegistrado={!!comunicacao}
                        onAcao={() => setModalComunicacao(true)}
                      />
                    </div>
                    <div className="min-w-0 border-t border-slate-200/90 pt-3">
                      {!comunicacao ? (
                        <div className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
                          <CampoPainel label="Data" valor="DD/MM/AAAA" vazio />
                          <CampoPainel label="Canal" valor="Canal da comunicação" vazio />
                          <CampoPainel label="Registrado por" valor="Nome" vazio />
                          <CampoPainel
                            label="Timestamp"
                            valor="AAAA-MM-DDTHH:MM:SS-03:00"
                            vazio
                            valorUmaLinha
                          />
                        </div>
                      ) : (
                        <>
                          <div className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                            <CampoPainel
                              label="Data"
                              valor={formatarDataPtBR(comunicacao.dataComunicacao)}
                            />
                            <CampoPainel
                              label="Canal"
                              valor={comunicacao.canalComunicacaoPlanoAcao?.nome ?? '—'}
                            />
                            <CampoPainel
                              label="Registrado por"
                              valor={comunicacao.createdBy?.trim() || '—'}
                            />
                            <CampoPainel
                              label="Timestamp"
                              valor={formatarTimestamp(comunicacao.timestamp)}
                              valorUmaLinha
                            />
                          </div>
                          {comunicacao.descricao?.trim() ? (
                            <div className="mt-4 rounded-lg bg-white p-2 text-sm leading-relaxed text-slate-800">
                              {comunicacao.descricao.trim()}
                            </div>
                          ) : null}
                        </>
                      )}
                    </div>
                  </section>

                  <section className={`${cardClass} flex min-w-0 flex-col sm:p-6 lg:h-full`}>
                    <div
                      data-pdf-grid="planos-revisao-conteudo"
                      className="flex flex-col justify-center lg:flex-1"
                    >
                      <div className="flex flex-col pb-3">
                        <PainelCabecalho
                          titulo="Próxima revisão"
                          descricao="Na data ou em caso de mudança significativa no ambiente de trabalho."
                          botaoLabel="Configurar"
                          onAcao={abrirModalRevisao}
                        />
                      </div>
                      <div className="border-t border-slate-200/90 pt-3">
                        <div
                          data-pdf-grid="planos-revisao-campos"
                          className="grid grid-cols-1 gap-5 sm:grid-cols-2"
                        >
                          <CampoPainel
                            label="Periodicidade"
                            valor={labelPeriodicidade(plano.periodicidadeRevisao)}
                            vazio={!plano.periodicidadeRevisao}
                            placeholderValor="Periodicidade"
                          />
                          <CampoPainel
                            label="Próxima revisão"
                            valor={formatarDataPtBR(plano.proximaRevisao)}
                            vazio={!plano.proximaRevisao}
                            placeholderValor="DD/MM/AAAA"
                          />
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                <section
                  data-pdf-grid="planos-resumo"
                  className={`${cardClass} grid min-w-0 grid-cols-2 sm:grid-cols-5`}
                >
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
                    <table className="w-full table-fixed min-w-[720px] text-sm">
                      <colgroup>
                        <col className="w-[38%]" />
                        <col className="w-[10%]" />
                        <col className="w-[22%]" />
                        <col className="w-[12%]" />
                        <col className="w-[18%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-slate-200 bg-white text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <th className="px-4 py-3 sm:px-5">
                            <div className="flex flex-wrap items-center gap-3">
                              <span>Ações</span>
                              <button
                                type="button"
                                data-pdf-exclude
                                onClick={() => setModalInfoAcoes(true)}
                                className="ml-[-8px] inline-flex rounded p-0.5 text-slate-500 transition-colors hover:cursor-pointer hover:text-slate-700"
                                aria-label="Por que tenho ações pré-definidas na lista?"
                              >
                                <Info className="size-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                data-pdf-exclude
                                onClick={abrirNovaAcao}
                                disabled={salvando}
                                className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-bold uppercase text-white hover:cursor-pointer disabled:opacity-50"
                                style={{ backgroundColor: colors.blueButton }}
                              >
                                Criar nova
                                <Plus className="size-3.5" aria-hidden />
                              </button>
                            </div>
                          </th>
                          <th className="px-3 py-3 text-center">Origem</th>
                          <th className="px-3 py-3">Responsável</th>
                          <th className="px-3 py-3">Prazo</th>
                          <th className="px-4 py-3 sm:px-5">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {acoes.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                              Nenhuma ação cadastrada.
                            </td>
                          </tr>
                        ) : (
                          acoes.map((acao) => (
                            <tr key={acao.id} className="border-b border-slate-100 last:border-0">
                              <td className="px-4 py-4 font-medium text-slate-900 sm:px-5">
                                {acao.descricao?.trim() || '—'}
                              </td>
                              <td className="px-3 py-4 text-center">
                                <span className={classesBadgeOrigem(acao.origem)}>
                                  {acao.origem}
                                </span>
                              </td>
                              <td className="px-3 py-4">
                                {nomeResponsavelAcao(acao) ? (
                                  <span
                                    style={{
                                      color: acao.responsavelVinculo
                                        ? colors.blueButton
                                        : colors.black,
                                    }}
                                  >
                                    {nomeResponsavelAcao(acao)}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">Responsável</span>
                                )}
                              </td>
                              <td className="px-3 py-4">
                                {acao.prazo != null && acao.prazo !== '' ? (
                                  <span className="text-slate-700">{formatarDataPtBR(acao.prazo)}</span>
                                ) : (
                                  <span className="text-slate-300">DD/MM/AAAA</span>
                                )}
                              </td>
                              <td className="px-4 py-4 sm:px-5">
                                <div className="flex items-center gap-2">
                                  {acaoSemStatusIniciado(acao.status) ? (
                                    <button
                                      type="button"
                                      disabled={salvando}
                                      onClick={() => abrirEditarAcao(acao)}
                                      className={`${classesBadgeStatus(acao.status)} hover:cursor-pointer disabled:opacity-50`}
                                      aria-label="Iniciar ação"
                                    >
                                      {labelBadgeStatus(acao.status)}
                                    </button>
                                  ) : (
                                    <span className={classesBadgeStatus(acao.status)}>
                                      {labelBadgeStatus(acao.status)}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    data-pdf-exclude
                                    aria-label="Editar ação"
                                    disabled={salvando}
                                    onClick={() => abrirEditarAcao(acao)}
                                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:cursor-pointer disabled:opacity-50"
                                  >
                                    <Pencil className="size-4" aria-hidden />
                                  </button>
                                  <button
                                    type="button"
                                    data-pdf-exclude
                                    aria-label="Excluir ação"
                                    disabled={salvando}
                                    onClick={() => setAcaoParaExcluir(acao)}
                                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="size-4" aria-hidden />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            ) : null}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalComunicacao}
        onOpenChange={(open) => {
          if (!open && !salvando) setModalComunicacao(false)
        }}
      >
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="w-full max-w-lg overflow-visible rounded-xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:p-7">
              <div className="flex items-start mb-1">
                <Image
                  src="/betaProfileMan2.png"
                  alt=""
                  width={44}
                  height={44}
                  className="mt-0.5 h-11 w-11 shrink-0 object-contain sm:h-10 sm:w-10"
                />
              </div>

              <div className="min-w-0">
                <h3 className="text-[20px] font-bold leading-snug text-slate-900 ">
                  Registrar comunicação aos colaboradores
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-700 sm:text-sm">
                  <span className="font-bold">Atenção:</span> Este registro gera um timestamp que
                  serve como prova de cumprimento do dever de informação (NR1 1.5.3.3).{' '}
                  <span className="font-semibold uppercase tracking-wide">
                    NÃO PODERÁ SER EDITADO DEPOIS.
                  </span>
                </p>
              </div>

              <form className="mt-3 space-y-4" onSubmit={submitComunicacao}>
                <div>
                  <label htmlFor="comunicacao-data" className="text-sm font-medium text-slate-900">
                    Data da comunicação <span className="text-red-500"> *</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoDataDiaMesAno
                      id="comunicacao-data"
                      required
                      className={modalComunicacaoInputClass}
                      value={comunicacaoForm.dataComunicacao}
                      onChange={(dataComunicacao) =>
                        setComunicacaoForm((f) => ({ ...f, dataComunicacao }))
                      }
                    />
                  </div>
                </div>

                <RadioPopoverSelect
                  id="comunicacao-canal"
                  label="Canal utilizado"
                  obrigatorio
                  value={comunicacaoForm.canalComunicacaoPlanoAcaoId}
                  onOpenChange={setCanalSelectAberto}
                  onChange={(canalComunicacaoPlanoAcaoId) =>
                    setComunicacaoForm((f) => ({ ...f, canalComunicacaoPlanoAcaoId }))
                  }
                  options={canaisSelect.map((c) => ({ value: c.id, label: c.nome }))}
                  placeholder="Canal utilizado"
                  popoverTitle="Canal utilizado"
                  popoverHint="Defina abaixo o Canal utilizado."
                  triggerClassName={modalComunicacaoInputClass}
                  emptyMessage="Nenhum canal de comunicação disponível."
                />

                <div>
                  <label
                    htmlFor="comunicacao-descricao"
                    className="text-sm font-medium text-slate-900"
                  >
                    Descrição do que foi comunicado <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <textarea
                      id="comunicacao-descricao"
                      required
                      rows={5}
                      maxLength={MAX_DESC_COMUNICACAO}
                      tabIndex={canalSelectAberto ? -1 : 0}
                      {...(canalSelectAberto ? { 'aria-hidden': true as const } : {})}
                      placeholder="Ex: Apresentação dos resultados do PGR 2026, principais riscos identificados e planos de ação em reunião geral com 87 colaboradores presentes."
                      className={`w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 pb-8 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-100 ${canalSelectAberto ? 'pointer-events-none' : ''}`}
                      value={comunicacaoForm.descricao}
                      onChange={(e) =>
                        setComunicacaoForm((f) => ({
                          ...f,
                          descricao: e.target.value.slice(0, MAX_DESC_COMUNICACAO),
                        }))
                      }
                    />
                    <span
                      className="pointer-events-none absolute bottom-2.5 right-3 text-xs tabular-nums text-slate-400"
                      aria-live="polite"
                    >
                      {comunicacaoForm.descricao.length}/{MAX_DESC_COMUNICACAO}
                    </span>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    checked={comunicacaoConfirmada}
                    onChange={(e) => setComunicacaoConfirmada(e.target.checked)}
                    className="mt-0.5 size-4 shrink-0 rounded border-slate-300 text-[#1DA1F2] focus:ring-[#1DA1F2]/30"
                  />
                  <span className="text-[13px] leading-tight text-slate-700 sm:text-sm">
                    Confirmo que a comunicação foi efetivamente realizada e os dados acima são
                    verdadeiros. Estou igualmente ciente de que este registro é imutável.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!podeSalvarComunicacao || salvando}
                  className="mt-2 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:cursor-pointer disabled:cursor-not-allowed disabled:bg-[#c4c4c4] disabled:text-white"
                  style={
                    podeSalvarComunicacao && !salvando
                      ? { backgroundColor: colors.blueButton }
                      : undefined
                  }
                >
                  {salvando ? 'Salvando…' : 'Salvar'}
                </button>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <Modal
        isOpen={modalRevisao}
        onOpenChange={(open) => {
          if (!open && !salvando) setModalRevisao(false)
        }}
      >
        <Modal.Backdrop>
          <Modal.Container placement="center" scroll="outside">
            <Modal.Dialog className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:p-6">
              <div className="flex items-start mb-2">
                <Image
                  src="/betaProfileMan2.png"
                  alt=""
                  width={44}
                  height={44}
                  className="h-10 w-10 shrink-0 object-contain"
                />
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-bold leading-snug text-slate-900 sm:text-xl">
                  Periodicidade da próxima revisão
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-700 sm:text-sm">
                  A NR1 sugere reavaliação anual, porém riscos mais elevados ou mudanças no ambiente
                  de trabalho podem exigir periodicidade menor. Defina abaixo a sua.
                </p>
              </div>

              <form className="mt-3 space-y-3" onSubmit={submitRevisao}>
                <div className="space-y-2.5" role="radiogroup" aria-label="Periodicidade da revisão">
                  {OPCOES_PERIODICIDADE_REVISAO.map((opcao) => {
                    const selecionada = revisaoForm.periodicidadeRevisao === opcao.valor
                    return (
                      <OpcaoPeriodicidadeRevisao
                        key={opcao.valor}
                        titulo={opcao.titulo}
                        descricao={opcao.descricao}
                        selecionada={selecionada}
                        onSelecionar={() =>
                          setRevisaoForm((f) => ({
                            periodicidadeRevisao: opcao.valor,
                            proximaRevisao:
                              opcao.valor === 'PERSONALIZADA' ? f.proximaRevisao : '',
                          }))
                        }
                      >
                        {opcao.valor === 'PERSONALIZADA' && selecionada ? (
                          <div className="mt-3">
                            <CampoDataDiaMesAno
                              id="revisao-data-personalizada"
                              required
                              className={modalComunicacaoInputClass}
                              value={revisaoForm.proximaRevisao}
                              onChange={(proximaRevisao) =>
                                setRevisaoForm((f) => ({ ...f, proximaRevisao }))
                              }
                            />
                          </div>
                        ) : null}
                      </OpcaoPeriodicidadeRevisao>
                    )
                  })}
                </div>

                <button
                  type="submit"
                  disabled={salvando}
                  className="mt-4 w-full rounded-lg bg-black py-3.5 text-sm font-semibold text-white transition-opacity hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {salvando ? 'Salvando…' : 'Salvar'}
                </button>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <Modal
        isOpen={modalAcao.open}
        onOpenChange={(open) => {
          if (!open && !salvando) setModalAcao({ open: false, acao: null })
        }}
      >
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="w-full max-w-lg overflow-visible rounded-xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:p-7">
              {!modalAcao.acao ? (
                <>
                  <div className="flex items-start">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-100">
                      <Plus className="size-5 text-slate-500" aria-hidden />
                    </div>
                  </div>

                  <div className="min-w-0 mt-2">
                    <h3 className="text-[20px] font-bold leading-snug text-slate-900">
                      Criar plano de ação 👋
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-700 sm:text-sm">
                      Crie um plano de ação personalizado.
                    </p>
                  </div>

                  <form className="mt-3 space-y-4" onSubmit={submitAcao}>
                    <div>
                      <label htmlFor="acao-descricao" className="text-sm font-medium text-slate-900">
                        Descrição da ação <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="acao-descricao"
                        required
                        placeholder="Descrição da ação"
                        className={`mt-1.5 ${modalComunicacaoInputClass}`}
                        value={acaoForm.descricao}
                        onChange={(e) =>
                          setAcaoForm((f) => ({ ...f, descricao: e.target.value }))
                        }
                      />
                    </div>

                    <div>
                      <label htmlFor="acao-responsavel" className="text-sm font-medium text-slate-900">
                        Responsável <span className="text-red-500">*</span>
                      </label>
                      <div className="mt-1.5">
                        <CampoResponsavelAcao
                          id="acao-responsavel"
                          required
                          className={modalComunicacaoInputClass}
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
                      <label htmlFor="acao-prazo" className="text-sm font-medium text-slate-900">
                        Prazo <span className="text-red-500">*</span>
                      </label>
                      <div className="mt-1.5">
                        <CampoDataDiaMesAno
                          id="acao-prazo"
                          required
                          className={modalComunicacaoInputClass}
                          value={acaoForm.prazo}
                          onChange={(prazo) => setAcaoForm((f) => ({ ...f, prazo }))}
                        />
                      </div>
                    </div>

                    <RadioPopoverSelect
                      id="acao-status-criar"
                      label="Status"
                      obrigatorio
                      value={acaoForm.status ?? ''}
                      onChange={(status) =>
                        setAcaoForm((f) => ({
                          ...f,
                          status: status as StatusPlanoAcaoAcao,
                        }))
                      }
                      options={OPCOES_STATUS_ACAO.map((opcao) => ({
                        value: opcao.valor,
                        label: opcao.label,
                      }))}
                      placeholder="Selecione o status"
                      popoverTitle="Status"
                      popoverHint="Defina o status da ação."
                      triggerClassName={modalComunicacaoInputClass}
                    />

                    <button
                      type="submit"
                      disabled={!podeSalvarAcaoCriar || salvando}
                      className="mt-2 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:cursor-pointer disabled:cursor-not-allowed disabled:bg-[#c4c4c4] disabled:text-white"
                      style={podeSalvarAcaoCriar && !salvando ? { backgroundColor: '#000000' } : undefined}
                    >
                      {salvando ? 'Salvando…' : 'Salvar'}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="flex items-start">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-100">
                      <Pencil className="size-5 text-slate-500" aria-hidden />
                    </div>
                  </div>

                  <div className="min-w-0 mt-2">
                    <h3 className="text-[20px] font-bold leading-snug text-slate-900">
                      Editar plano de ação 👋
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-700 sm:text-sm">
                      Atualize informações do plano de ação.
                    </p>
                  </div>

                  <form className="mt-3 space-y-4" onSubmit={submitAcao}>
                    <div>
                      <label
                        htmlFor="acao-descricao-editar"
                        className="text-sm font-medium text-slate-900"
                      >
                        Descrição da ação <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="acao-descricao-editar"
                        required
                        placeholder="Descrição da ação"
                        className={`mt-1.5 ${modalComunicacaoInputClass}`}
                        value={acaoForm.descricao}
                        onChange={(e) =>
                          setAcaoForm((f) => ({ ...f, descricao: e.target.value }))
                        }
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
                          className={modalComunicacaoInputClass}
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
                          className={modalComunicacaoInputClass}
                          value={acaoForm.prazo}
                          onChange={(prazo) => setAcaoForm((f) => ({ ...f, prazo }))}
                        />
                      </div>
                    </div>

                    <RadioPopoverSelect
                      id="acao-status-editar"
                      label="Status"
                      value={acaoForm.status ?? 'EM_CURSO'}
                      onChange={(status) =>
                        setAcaoForm((f) => ({
                          ...f,
                          status: status as StatusPlanoAcaoAcao,
                        }))
                      }
                      options={OPCOES_STATUS_ACAO.map((opcao) => ({
                        value: opcao.valor,
                        label: opcao.label,
                      }))}
                      placeholder="Selecione o status"
                      popoverTitle="Status"
                      popoverHint="Defina o status da ação."
                      triggerClassName={modalComunicacaoInputClass}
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
                </>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <Modal isOpen={modalInfoAcoes} onOpenChange={setModalInfoAcoes}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="relative w-full max-w-[470px] rounded-xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:p-7">
              <button
                type="button"
                onClick={() => setModalInfoAcoes(false)}
                className="absolute right-5 top-4 text-sm font-semibold text-neutral-500 transition-colors hover:cursor-pointer hover:text-neutral-700"
              >
                Fechar
              </button>
              <h2 className="text-center text-[20px] font-bold leading-snug text-black mt-4 sm:text-xl">
                Porque tenho ações
                <br />
                pré-definidas na lista?
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-[1.4] text-black">
                <p>
                  Com base no painel &ldquo;Resultados por dimensão&rdquo; do Laudo NR1 além do
                  resumo já mapeamos automaticamente para você algumas oportunidades de ações
                  recomendadas.
                </p>
                <p>
                  Essas ações são apenas sugestões e você pode apagar elas caso não façam sentido no
                  momento, também pode criar suas ações personalizadas clicando no botão{' '}
                  <strong>&ldquo;Criar Nova+&rdquo;</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalInfoAcoes(false)}
                className="mt-6 w-full rounded-md px-4 py-3 text-sm font-semibold text-white transition-opacity hover:cursor-pointer hover:opacity-90"
                style={{ backgroundColor: '#000000' }}
              >
                Ok, entendi
              </button>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <AppConfirmModal
        isOpen={!!acaoParaExcluir}
        onOpenChange={(open) => {
          if (!open) setAcaoParaExcluir(null)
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
        onConfirm={confirmarExclusaoAcao}
      />
    </div>
  )
}

function CabecalhoPlanos({
  onBaixarPdf,
  gerandoPdf = false,
  desabilitarPdf = false,
}: {
  onBaixarPdf?: () => void
  gerandoPdf?: boolean
  desabilitarPdf?: boolean
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row mt-4 sm:items-start sm:justify-between">
      <div className="flex min-w-0 items-start gap-4 flex-col">
        <Image
          src="/betaProfileMan2.png"
          alt=""
          width={46}
          height={46}
          className="shrink-0 object-contain"
        />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-[26px]">Planos de Ação</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            Réguas de acompanhamento formais com rastreabilidade dos planos de ação estabelecidos
            através da análise dos pontos verificados no laudo.
          </p>
        </div>
      </div>
      {onBaixarPdf ? (
        <button
          type="button"
          data-pdf-exclude
          onClick={onBaixarPdf}
          disabled={desabilitarPdf || gerandoPdf}
          className="inline-flex shrink-0 items-center gap-1.5 self-end text-sm font-bold text-slate-900 transition-opacity hover:cursor-pointer  disabled:pointer-events-none disabled:opacity-40"
        >
          {gerandoPdf ? 'Baixando PDF…' : 'Baixar PDF'}
          {gerandoPdf ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Download size={14} className="h-8 w-8 rounded-full bg-[#F5F5F5] p-2" />
          )}
        </button>
      ) : null}
    </div>
  )
}

function OpcaoPeriodicidadeRevisao({
  titulo,
  descricao,
  selecionada,
  onSelecionar,
  children,
}: {
  titulo: string
  descricao: string
  selecionada: boolean
  onSelecionar: () => void
  children?: React.ReactNode
}) {
  return (
    <div
      className={`w-full rounded-xl border p-3 transition-colors ${selecionada
        ? 'border-[#1DA1F2] bg-[#E8F4FD]'
        : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selecionada}
        onClick={onSelecionar}
        className="flex w-full items-start gap-3 text-left hover:cursor-pointer"
      >
        <span
          aria-hidden
          className={[
            'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
            selecionada ? 'border-[#306ED0]' : 'border-slate-300',
          ].join(' ')}
        >
          {selecionada ? <span className="size-2 rounded-full bg-[#306ED0]" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-semibold ${selecionada ? 'text-[#306ED0]' : 'text-slate-900'}`}
          >
            {titulo}
          </p>
          <p className="mt-1 text-[13px] leading-snug text-slate-600">{descricao}</p>
        </div>
      </button>
      {children}
    </div>
  )
}

function PainelCabecalho({
  titulo,
  descricao,
  botaoLabel,
  onAcao,
  botaoDisabled,
  botaoRegistrado,
}: {
  titulo: string
  descricao: string
  botaoLabel: string
  onAcao: () => void
  botaoDisabled?: boolean
  botaoRegistrado?: boolean
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1 pr-0 sm:pr-4">
        <h2 className="text-[16px] font-bold leading-snug text-slate-900 sm:text-base">{titulo}</h2>
        <p className="text-[13px] leading-relaxed text-slate-800 sm:text-sm">{descricao}</p>
      </div>
      {botaoRegistrado ? (
        <span
          data-pdf-exclude
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: '#047857' }}
        >
          Registrada
          <Check className="size-4" aria-hidden />
        </span>
      ) : (
        <BotaoPrimario onClick={onAcao} disabled={botaoDisabled}>
          {botaoLabel}
        </BotaoPrimario>
      )}
    </div>
  )
}

function CampoPainel({
  label,
  valor,
  vazio = false,
  placeholderValor,
  valorUmaLinha = false,
}: {
  label: string
  valor: string
  vazio?: boolean
  placeholderValor?: string
  valorUmaLinha?: boolean
}) {
  const exibir = vazio ? (placeholderValor ?? valor) : valor
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-slate-400 sm:text-xs">{label}</p>
      <p
        className={`mt-1 min-w-0 leading-snug ${valorUmaLinha ? 'truncate text-xs tabular-nums' : 'text-sm'
          } ${vazio ? 'text-slate-300' : 'font-medium text-slate-800'}`}
        title={valorUmaLinha ? exibir : undefined}
      >
        {exibir}
      </p>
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
          className="pointer-events-none absolute left-0 top-5 bottom-5 w-px bg-slate-200/90 sm:hidden"
          aria-hidden
        />
      ) : null}
      {divisorDesktop ? (
        <span
          className="pointer-events-none absolute left-0 top-5 bottom-5 hidden w-px bg-slate-200/90 sm:block"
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
