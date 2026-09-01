'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  RefreshCw,
  Scale,
  Search,
  ShieldAlert,
  Wallet,
  X,
} from 'lucide-react'
import AppLoading from '@/app/components/ui/appLoading'
import RadioPopoverSelect from '@/app/components/ui/radioPopoverSelect'
import PaginationControls from '@/app/(private)/questionnaire/list/PaginationControls'
import { formatarDataPtBR } from '@/app/(private)/relatorio/[questionarioId]/planos/planosUtils'
import {
  RELATORIO_COMPLIANCE_TIPOS,
  RELATORIOS_COMPLIANCE,
  type RelatorioComplianceTipo,
} from '@/app/(private)/relatorios/constants'
import { hrefPaginaAcaoMe } from '@/app/components/plano-acao/planoAcaoPaths'
import { colors } from '@/app/colors'
import { initialsFromName } from '@/app/service/decodeJwtPayload'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import { IconeRelatorioDocumentosTrabalhistas, IconeRelatorioExposicaoFinanceira, IconeRelatorioInsightsRiscos, IconeRelatorioTransparenciaSalarial, IconeUser } from '@/icons/icons'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'
import type {
  PlanoAcaoPainelItem,
  PlanoAcaoPainelListResponse,
  PlanoAcaoPainelStatusFiltro,
  PlanoAcaoPainelTipo,
  ResumoPlanoAcaoPainel,
} from '@/types/api/plano-acao-painel'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'
import { extrairData } from '@/utils/extrairData'

const PAGE_SIZE = 5
const BUSCA_DEBOUNCE_MS = 1000

const RESUMO_VAZIO: ResumoPlanoAcaoPainel = {
  totalAcoes: 0,
  acoesConcluidas: 0,
  acoesSemResponsavel: 0,
  progressoGeralPercentual: 0,
}

const RELATORIO_ICONS: Record<
  RelatorioComplianceTipo,
  typeof IconeRelatorioExposicaoFinanceira
> = {
  'exposicao-financeira': IconeRelatorioExposicaoFinanceira,
  'transparencia-salarial': IconeRelatorioTransparenciaSalarial,
  'documentos-trabalhistas': IconeRelatorioDocumentosTrabalhistas,
  'insights-riscos': IconeRelatorioInsightsRiscos,
}

const RELATORIOS = RELATORIO_COMPLIANCE_TIPOS.map((tipo) => {
  const meta = RELATORIOS_COMPLIANCE[tipo]
  return {
    id: tipo,
    titulo: meta.tituloCard,
    descricao: meta.descricaoCard,
    href: meta.href,
    Icon: RELATORIO_ICONS[tipo],
  }
})

const AREAS_FILTRO: { value: PlanoAcaoPainelTipo | ''; label: string }[] = [
  { value: '', label: 'Todas as áreas' },
  { value: 'NR1', label: 'NR-1' },
  { value: 'DOC_TRABALHISTA', label: 'Doc. Trabalhista' },
  { value: 'REGULATORIOS', label: 'Regulatórios' },
  { value: 'TRANSPARENCIA_SALARIAL', label: 'Transparência Salarial' },
]

const STATUS_FILTRO: { value: PlanoAcaoPainelStatusFiltro | ''; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'CONCLUIDA', label: 'Concluído' },
  { value: 'EM_CURSO', label: 'Em curso' },
  { value: 'ATRASADA', label: 'Atrasado' },
  { value: 'NAO_INICIADO', label: 'Não iniciado' },
]

const BADGE_AREA_CLASS =
  'inline-flex h-7 w-[9rem] shrink-0 items-center justify-center truncate rounded bg-[#F4F4F4] px-2 text-[10.5px] font-semibold uppercase tracking-wide text-black'

const filtroSelectClass =
  'w-full min-w-[11rem] rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-10 text-left text-sm outline-none transition-shadow focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

const filtroBuscaClass =
  'w-full rounded-full border-0 bg-[#F2F2F2] py-2.5 pl-9 pr-10 text-sm text-slate-900 outline-none placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden'

function labelStatus(status: StatusPlanoAcaoAcao | null): string {
  if (status === 'ATRASADA') return 'ATRASADO'
  if (status === 'EM_CURSO') return 'EM CURSO'
  if (status === 'CONCLUIDA') return 'CONCLUÍDO'
  return 'NÃO INICIADO'
}

function classesBadgeStatusPainel(status: StatusPlanoAcaoAcao | null): string {
  const base =
    'inline-flex h-8 min-w-[7.5rem] shrink-0 items-center justify-center rounded px-3 py-1 text-center text-xs font-bold uppercase tracking-wide'
  if (status === 'ATRASADA') return `${base} bg-[#FFEDD5] text-[#EA580C]`
  if (status === 'EM_CURSO') return `${base} bg-[#D2ECFC] text-[#1DA1F2]`
  if (status === 'CONCLUIDA') return `${base} bg-[#A7F3D0] text-[#047857]`
  return `${base} bg-[#F5F5F5] text-slate-500`
}

function nomeResponsavel(item: PlanoAcaoPainelItem): string {
  return item.responsavelVinculo?.nome?.trim() || item.responsavel?.trim() || ''
}

function labelAreaBadge(area: string, tipo: PlanoAcaoPainelTipo): string {
  if (tipo === 'TRANSPARENCIA_SALARIAL' || area === 'Transparência Salarial') {
    return 'Trans. Salarial'
  }
  return area
}

function corAvatar(nome: string): string {
  const cores = ['#A78BFA', '#60A5FA', '#F472B6', '#34D399', '#FBBF24']
  let hash = 0
  for (let i = 0; i < nome.length; i++) hash = (hash + nome.charCodeAt(i) * (i + 1)) % 997
  return cores[hash % cores.length]!
}

function sufixoPlanos(n: number): string {
  return n === 1 ? 'plano' : 'planos'
}

export default function PainelGeralTab() {
  useRegistrarUsoPlataformaMount('PAINEL_GERAL_CONTROLE')
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [buscaDebounced, setBuscaDebounced] = useState('')
  const [area, setArea] = useState<PlanoAcaoPainelTipo | ''>('')
  const [responsavelId, setResponsavelId] = useState('')
  const [status, setStatus] = useState<PlanoAcaoPainelStatusFiltro | ''>('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [itens, setItens] = useState<PlanoAcaoPainelItem[]>([])
  const [resumo, setResumo] = useState<ResumoPlanoAcaoPainel>(RESUMO_VAZIO)
  const [vinculos, setVinculos] = useState<AcessoVinculo[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const t = window.setTimeout(() => {
      const proxima = busca.trim()
      setBuscaDebounced((atual) => (atual === proxima ? atual : proxima))
    }, BUSCA_DEBOUNCE_MS)
    return () => window.clearTimeout(t)
  }, [busca])

  const buscaDebouncedInicial = useRef(true)
  useEffect(() => {
    if (buscaDebouncedInicial.current) {
      buscaDebouncedInicial.current = false
      return
    }
    setPage(1)
  }, [buscaDebounced])

  useEffect(() => {
    let cancelled = false

    async function carregarVinculos() {
      try {
        const raw = await nextClient<AcessoVinculo[] | { data: AcessoVinculo[] }>(
          '/api/acesso/vinculos',
        )
        if (cancelled) return
        const lista = extrairData(raw)
        setVinculos(Array.isArray(lista) ? lista : [])
      } catch {
        if (!cancelled) setVinculos([])
      }
    }

    void carregarVinculos()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function carregar() {
      setLoading(true)
      setErro(null)
      try {
        const qs = new URLSearchParams()
        qs.set('page', String(page))
        qs.set('pageSize', String(PAGE_SIZE))
        if (buscaDebounced) qs.set('descricao', buscaDebounced)
        if (area) qs.set('area', area)
        if (responsavelId) qs.set('responsavelId', responsavelId)
        if (status) qs.set('status', status)

        const raw = await nextClient<
          PlanoAcaoPainelListResponse | { data: PlanoAcaoPainelListResponse }
        >(`/api/plano-acao/painel?${qs.toString()}`)
        if (cancelled) return
        const data = extrairData(raw)
        setItens(Array.isArray(data?.itens) ? data.itens : [])
        setResumo(data?.resumo ?? RESUMO_VAZIO)
        setTotalPages(data?.totalPages ?? 0)
      } catch (e) {
        if (cancelled) return
        setErro(extrairMensagemErro(e, 'Não foi possível carregar o painel geral'))
        setItens([])
        setResumo(RESUMO_VAZIO)
        setTotalPages(0)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void carregar()
    return () => {
      cancelled = true
    }
  }, [page, buscaDebounced, area, responsavelId, status, reloadToken])

  const opcoesResponsavel = useMemo(
    () => [
      { value: '', label: 'Todos os responsáveis' },
      ...vinculos.map((v) => ({
        value: v.id,
        label: v.nome?.trim() || 'Sem nome',
      })),
    ],
    [vinculos],
  )

  const temFiltro = Boolean(busca.trim() || area || responsavelId || status)

  function limparFiltros() {
    setBusca('')
    setBuscaDebounced('')
    setArea('')
    setResponsavelId('')
    setStatus('')
    setPage(1)
  }

  function alterarArea(v: string) {
    setArea(v as PlanoAcaoPainelTipo | '')
    setPage(1)
  }

  function alterarResponsavel(v: string) {
    setResponsavelId(v)
    setPage(1)
  }

  function alterarStatus(v: string) {
    setStatus(v as PlanoAcaoPainelStatusFiltro | '')
    setPage(1)
  }

  return (
    <div className="w-full min-w-0 bg-white p-6 sm:p-10">
      <div className="mx-auto w-full min-w-0 max-w-[1240px] space-y-6">
        <header className="flex flex-col gap-4">
          <div className="flex min-w-0 items-start gap-3 flex-col">
            <Image
              src="/betaProfileMan2.png"
              alt=""
              width={46}
              height={46}
              className="shrink-0 object-contain"
            />
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold text-black">
                Painel Geral de Controle:
              </h1>
              <p className="max-w-xl text-[18px] leading-[1.2] text-black">
                Acompanhe todos os planos de ação em curso, responsabilidades alocadas e progresso
                de compliance da empresa.
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <AppLoading
            text="Carregando painel geral..."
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
                  onClick={() => setReloadToken((n) => n + 1)}
                >
                  <RefreshCw size={14} />
                  Tentar novamente
                </button>
              </div>
            ) : null}

            {!erro ? (
              <>
                <section className="grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-4">
                  <KpiCard
                    titulo="Planos de Ação"
                    valor={resumo.totalAcoes}
                    sufixo={sufixoPlanos(resumo.totalAcoes)}
                    descricao="Total de planos de ação"
                  />
                  <KpiCard
                    titulo="Concluídos"
                    valor={resumo.acoesConcluidas}
                    sufixo={sufixoPlanos(resumo.acoesConcluidas)}
                    descricao="Planos concluídos com sucesso"
                  />
                  <KpiCard
                    titulo="Sem Responsável"
                    valor={resumo.acoesSemResponsavel}
                    sufixo={sufixoPlanos(resumo.acoesSemResponsavel)}
                    descricao="Planos sem responsável alocado"
                    destaque
                  />
                  <KpiCard
                    titulo="Progresso Geral"
                    valor={`${Math.round(resumo.progressoGeralPercentual)}%`}
                    descricao="Progresso dos planos de ação"
                  />
                </section>

                <section className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <div className="relative w-full shrink-0 sm:w-52">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                      aria-hidden
                    />
                    <input
                      type="search"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      placeholder="Busca por palavra"
                      aria-label="Busca por palavra"
                      className={filtroBuscaClass}
                    />
                    {busca ? (
                      <button
                        type="button"
                        onClick={() => setBusca('')}
                        aria-label="Limpar busca"
                        className="absolute top-1/2 right-3 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:cursor-pointer hover:bg-slate-200/80 hover:text-slate-700"
                      >
                        <X className="size-3.5" strokeWidth={2.5} aria-hidden />
                      </button>
                    ) : null}
                  </div>

                  <RadioPopoverSelect
                    id="painel-filtro-area"
                    label="Área"
                    hideLabel
                    triggerIcon="chevron"
                    className="relative min-w-[11rem] w-full sm:w-auto"
                    value={area}
                    onChange={alterarArea}
                    options={AREAS_FILTRO}
                    placeholder="Todas as áreas"
                    popoverTitle="Área"
                    triggerClassName={filtroSelectClass}
                  />
                  <RadioPopoverSelect
                    id="painel-filtro-responsavel"
                    label="Responsável"
                    hideLabel
                    triggerIcon="chevron"
                    className="relative min-w-[11rem] w-full sm:w-auto"
                    value={responsavelId}
                    onChange={alterarResponsavel}
                    options={opcoesResponsavel}
                    placeholder="Todos os responsáveis"
                    popoverTitle="Responsável"
                    triggerClassName={filtroSelectClass}
                  />
                  <RadioPopoverSelect
                    id="painel-filtro-status"
                    label="Status"
                    hideLabel
                    triggerIcon="chevron"
                    className="relative min-w-[11rem] w-full sm:w-auto"
                    value={status}
                    onChange={alterarStatus}
                    options={STATUS_FILTRO}
                    placeholder="Todos os status"
                    popoverTitle="Status"
                    triggerClassName={filtroSelectClass}
                  />
                  {temFiltro ? (
                    <button
                      type="button"
                      onClick={limparFiltros}
                      className="ml-2 text-sm font-medium text-slate-500 underline-offset-2 hover:cursor-pointer hover:text-slate-800 hover:underline"
                    >
                      Limpar filtros
                    </button>
                  ) : null}
                </section>

                <section className="flex max-w-full flex-col gap-3">
                  <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                    Principais ações — Compliance & Riscos
                  </h2>
                  <div className="max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="max-w-full overflow-x-auto">
                      <table className="w-full min-w-[960px] table-fixed text-sm">
                        <colgroup>
                          <col className="w-[28%]" />
                          <col className="w-[16%]" />
                          <col className="w-[18%]" />
                          <col className="w-[14%]" />
                          <col className="w-[12%]" />
                          <col className="w-[12%]" />
                        </colgroup>
                        <thead>
                          <tr className="border-b border-slate-200 bg-white text-left text-xs font-semibold uppercase tracking-wide text-black">
                            <th className="px-4 py-3 sm:px-5">Plano de ação</th>
                            <th className="px-4 py-3 text-center">Área</th>
                            <th className="px-4 py-3">Responsável</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-3 py-3">Prazo</th>
                            <th className="px-3 py-3 sm:px-4">
                              <span className="sr-only">Ver</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {itens.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                                Nenhuma ação encontrada com os filtros atuais.
                              </td>
                            </tr>
                          ) : (
                            itens.map((acao) => {
                              const nome = nomeResponsavel(acao)
                              const semResponsavel = !nome
                              const hrefAcao = hrefPaginaAcaoMe(acao)
                              return (
                                <tr
                                  key={`${acao.tipo}-${acao.id}`}
                                  className="border-b border-slate-100 last:border-0"
                                >
                                  <td className="px-4 py-4 font-bold text-black sm:px-5">
                                    {acao.descricao?.trim() || '—'}
                                  </td>
                                  <td className="px-4 py-4 text-center">
                                    <span className={BADGE_AREA_CLASS} title={acao.area}>
                                      {labelAreaBadge(acao.area, acao.tipo)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-4">
                                    {semResponsavel ? (
                                      <div className="flex min-w-0 items-center gap-2 opacity-40">
                                        <span
                                          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100"
                                          aria-hidden
                                        >
                                          <IconeUser className="size-5 text-slate-500" />
                                        </span>
                                        <span className="truncate text-slate-400">Responsável</span>
                                      </div>
                                    ) : (
                                      <div className="flex min-w-0 items-center gap-2">
                                        {acao.responsavelVinculo?.id ? (
                                          <span
                                            className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                            style={{ backgroundColor: corAvatar(nome) }}
                                            aria-hidden
                                          >
                                            {initialsFromName(nome)}
                                          </span>
                                        ) : (
                                          <span
                                            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100"
                                            aria-hidden
                                          >
                                            <IconeUser className="size-5 text-slate-500" />
                                          </span>
                                        )}
                                        <span className="truncate text-black" title={nome}>
                                          {nome}
                                        </span>
                                      </div>
                                    )}
                                  </td>
                                  <td className={`px-3 py-4 ${semResponsavel ? 'opacity-40' : ''}`}>
                                    <span className={classesBadgeStatusPainel(acao.status)}>
                                      {labelStatus(acao.status)}
                                    </span>
                                  </td>
                                  <td
                                    className={`px-3 py-4 ${semResponsavel ? 'opacity-40 text-slate-400' : 'text-black'
                                      }`}
                                  >
                                    {acao.prazo ? (
                                      formatarDataPtBR(acao.prazo)
                                    ) : (
                                      <span className="text-slate-300">DD/MM/AAAA</span>
                                    )}
                                  </td>
                                  <td className="px-3 py-4 sm:px-4">
                                    <button
                                      type="button"
                                      disabled={!hrefAcao}
                                      onClick={() => {
                                        if (hrefAcao) router.push(hrefAcao)
                                      }}
                                      className="rounded-md border border-black bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase transition-colors hover:cursor-pointer hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      Ver
                                    </button>
                                  </td>
                                </tr>
                              )
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>

                {totalPages > 1 ? (
                  <PaginationControls
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                ) : null}

                <section className="space-y-3 pt-2">
                  <h2 className="text-[18px] font-semibold text-black">
                    Relatórios disponíveis
                  </h2>
                  <div className="grid w-full auto-rows-fr grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {RELATORIOS.map(({ id, titulo, descricao, href, Icon }) => (
                      <Link
                        key={id}
                        href={href}
                        className="group box-border flex h-full min-h-[104px] w-full min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 no-underline transition-colors hover:border-[#1DA1F2]/45 hover:bg-[#F8FBFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DA1F2]/35"
                      >
                        <span
                          className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5F5F5] transition-colors group-hover:bg-[#EAF6FE]"
                          aria-hidden
                        >
                          <Icon className="size-5 shrink-0 text-slate-500" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-extrabold leading-snug text-black">
                            {titulo}
                          </p>
                          <p className="mt-1 text-[13px] leading-snug text-black">
                            {descricao}
                          </p>
                          <p
                            className="mt-2 text-[13px] font-semibold leading-snug"
                            style={{ color: colors.blueButton }}
                          >
                            Relatório disponível
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}

function KpiCard({
  titulo,
  valor,
  sufixo,
  descricao,
  destaque = false,
}: {
  titulo: string
  valor: number | string
  sufixo?: string
  descricao: string
  destaque?: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-left ${destaque ? 'border-[#FBDCEA] bg-[#FBDCEA]' : 'border-slate-200 bg-white'
        } `}
    >
      <p className="text-[13px] font-semibold tracking-wide text-slate-900 uppercase">
        {titulo}
      </p>
      <p className="mt-2 flex items-baseline gap-1.5 leading-none">
        <span className="text-[42px] font-bold text-slate-900">{valor}</span>
        {sufixo ? (
          <span className="text-[25px] font-bold text-black">{sufixo}</span>
        ) : null}
      </p>
      <p className="mt-2 text-[13px] leading-snug text-black">{descricao}</p>
    </div>
  )
}
