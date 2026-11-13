'use client'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { colors } from '../../../colors'
import Button from '../../../components/ui/appButton'
import QuestTableList, {
  QuestTableEmptyState,
  type Questionario as QuestTableRow,
} from '../../../components/ui/questTableList'
import type { QuestionarioListagem as QuestionarioApi } from '@/types/models/questionario'
import { nextClient } from '../../../service/nextClient'
import { registrarCtaNovoQuestionario, useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'
import PaginationControls from './PaginationControls'
import QuestionarioRelatorioFilterBar, {
  type RelatorioFiltro,
  type RelatorioTipoFiltro,
} from './QuestionarioRelatorioFilterBar'
import CombinarRelatoriosSucessoBanner from './CombinarRelatoriosSucessoBanner'
import { PaginatedResponse } from '@/app/service/paginetedResponse'
import { mapQuestionarioToQuestTableRow } from '@/app/service/questionarioListMap'
import AppLoading from '@/app/components/ui/appLoading'
import type { RadioPopoverSelectOption } from '@/app/components/ui/radioPopoverSelect'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'
import { extrairData } from '@/utils/extrairData'

const PAGE_SIZE = 10
const PAGE_CONTENT_CLASS = 'w-full max-w-6xl px-4'

function buildPaginadoUrl(
  filtro: RelatorioFiltro,
  page: number,
  extras?: { tipo?: RelatorioTipoFiltro; createdBy?: string },
): string {
  const qs = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
  })

  switch (filtro) {
    case 'ativos':
      qs.set('ativo', 'true')
      break
    case 'finalizados':
      qs.set('situacao', 'finalizado')
      break
    case 'arquivados':
      qs.set('ativo', 'false')
      break
    case 'todos':
    default:
      break
  }

  if (extras?.tipo) qs.set('tipo', extras.tipo)
  if (extras?.createdBy) qs.set('createdBy', extras.createdBy)

  return `/api/questionario/paginado?${qs.toString()}`
}

export default function ListQuestionsClient() {
  useRegistrarUsoPlataformaMount('RELATORIOS')
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [filtro, setFiltro] = useState<RelatorioFiltro>('todos')
  const [tipo, setTipo] = useState<RelatorioTipoFiltro>('')
  /** ID do vínculo (`/api/acesso/vinculos`). */
  const [responsavelId, setResponsavelId] = useState('')

  const [quests, setQuests] = useState<QuestTableRow[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [combinarSucessoVisivel, setCombinarSucessoVisivel] = useState(false)
  /** Existe ao menos um questionário finalizado (ativo ou inativo); evita abas quando o total é zero nos dois */
  const [hasAnyQuestionarioFinalizado, setHasAnyQuestionarioFinalizado] = useState<boolean | null>(null)
  const [vinculos, setVinculos] = useState<AcessoVinculo[]>([])

  const nomeResponsavelSelecionado = useMemo(() => {
    if (!responsavelId) return ''
    return vinculos.find((v) => v.id === responsavelId)?.nome?.trim() || ''
  }, [responsavelId, vinculos])

  const temFiltroExtra = Boolean(tipo || responsavelId)

  const setFiltroTab = useCallback((nextFiltro: RelatorioFiltro) => {
    setFiltro(nextFiltro)
    setPage(1)
  }, [])

  const setTipoFiltro = useCallback((next: RelatorioTipoFiltro) => {
    setTipo(next)
    setPage(1)
  }, [])

  const setResponsavelFiltro = useCallback((next: string) => {
    setResponsavelId(next)
    setPage(1)
  }, [])

  const limparFiltrosExtra = useCallback(() => {
    setTipo('')
    setResponsavelId('')
    setPage(1)
  }, [])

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

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<PaginatedResponse<QuestionarioApi>>(
        buildPaginadoUrl(filtro, page, {
          tipo: tipo || undefined,
          createdBy: nomeResponsavelSelecionado || undefined,
        }),
      )
      const itens = res.data.itens ?? []
      const total = typeof res.data.total === 'number' ? res.data.total : itens.length
      setQuests(itens.map(mapQuestionarioToQuestTableRow))
      setTotalPages(Math.max(1, res.data.totalPages ?? 1))
      setTotalCount(total)

      if (total > 0) {
        setHasAnyQuestionarioFinalizado(true)
      } else {
        const resTodos = await nextClient<PaginatedResponse<QuestionarioApi>>(
          `/api/questionario/paginado?page=1&pageSize=1`,
        )
        const totalGeral =
          typeof resTodos.data?.total === 'number' ? resTodos.data.total : 0
        setHasAnyQuestionarioFinalizado(totalGeral > 0)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar relatórios')
      setQuests([])
      setTotalPages(1)
      setTotalCount(0)
      setHasAnyQuestionarioFinalizado(null)
    } finally {
      setLoading(false)
    }
  }, [page, filtro, tipo, nomeResponsavelSelecionado])

  useEffect(() => {
    load()
  }, [load])

  const opcoesResponsavel = useMemo<RadioPopoverSelectOption[]>(
    () => [
      { value: '', label: 'Todos' },
      ...vinculos.map((v) => ({
        value: v.id,
        label: v.nome?.trim() || 'Sem nome',
      })),
    ],
    [vinculos],
  )

  const listaVaziaReal = !loading && !error && totalCount === 0
  const mostrarTituloENovo = hasAnyQuestionarioFinalizado === true
  const mostrarAbasFiltro = hasAnyQuestionarioFinalizado === true
  const listaVaziaPorFiltro = listaVaziaReal && mostrarAbasFiltro && temFiltroExtra

  async function handleDelete(q: QuestTableRow) {
    setDeleting(true)
    try {
      await nextClient<{ ok: boolean }>(`/api/questionario/${q.id}`, { method: 'DELETE' })
      await load()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      className="flex w-full flex-col items-center justify-start overflow-x-hidden p-15"
      style={{ backgroundColor: colors.white }}
    >
      {mostrarTituloENovo ? (
        <div className={`mb-8 ${PAGE_CONTENT_CLASS}`}>
          <img className="mb-3 h-[44px] w-[44px]" src="/betaProfileMan2.png" alt="" aria-hidden />
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
                Seus questionários
              </h2>
              <span className=" block text-sm font-medium" style={{ color: colors.gray }}>
                Lista completa de status e respostas de seus questionários
              </span>
            </div>
            <Link href="/questionnaire/new" className="shrink-0" onClick={registrarCtaNovoQuestionario}>
              <Button text="Novo questionário" style={{ backgroundColor: colors.blueButton }} />
            </Link>
          </div>
        </div>
      ) : null}
      {mostrarAbasFiltro ? (
        <QuestionarioRelatorioFilterBar
          filtro={filtro}
          onChange={setFiltroTab}
          tipo={tipo}
          onTipoChange={setTipoFiltro}
          responsavel={responsavelId}
          onResponsavelChange={setResponsavelFiltro}
          opcoesResponsavel={opcoesResponsavel}
          onLimparFiltros={limparFiltrosExtra}
          className={`mb-4 ${PAGE_CONTENT_CLASS}`}
        />
      ) : null}

      <div className={`${PAGE_CONTENT_CLASS} ${listaVaziaReal && !loading ? '' : 'pb-[72px]'}`}>
        {combinarSucessoVisivel ? (
          <CombinarRelatoriosSucessoBanner onFechar={() => setCombinarSucessoVisivel(false)} />
        ) : null}
        {error && (
          <p className="text-sm mb-4" style={{ color: '#b91c1c' }}>{error}</p>
        )}
        {loading && hasAnyQuestionarioFinalizado !== true ? (
          <AppLoading text="Carregando relatórios..." />
        ) : loading ? (
          <AppLoading
            text="Carregando relatórios..."
            className="flex w-full flex-col items-center justify-center gap-3 py-24"
          />
        ) : listaVaziaReal ? (
          mostrarAbasFiltro ? (
            listaVaziaPorFiltro ? (
              <div className="flex flex-col items-center py-16 text-center">
                <p className="text-base font-medium" style={{ color: colors.black }}>
                  Nenhum relatório encontrado com esses filtros.
                </p>
                <button
                  type="button"
                  onClick={limparFiltrosExtra}
                  className="mt-3 cursor-pointer text-sm font-medium underline-offset-2 hover:underline"
                  style={{ color: colors.blue }}
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <QuestTableEmptyState />
            )
          ) : (
            <div className="flex flex-col items-center py-12">
              <div className="flex flex-col items-center text-center">
                <img className="w-[64px] h-[64px] mb-4" src="/betaProfileMan2.png" />

                <h3 className="text-black font-bold text-2xl text-center">Ainda sem <br /> Questionários</h3>
                <p className="text-[#888888] text-sm font-medium mt-1">Vamos criar agora? É super simples!</p>

              </div>
              <Button
                className="mt-4"
                text="Novo questionário"
                icon={Plus}
                onPress={() => {
                  registrarCtaNovoQuestionario()
                  router.push('/questionnaire/new')
                }}
                style={{ backgroundColor: colors.blueButton, color: colors.white }}
              />
            </div>
          )
        ) : (
          <>
            <QuestTableList
              quests={quests}
              onApagarRelatorio={handleDelete}
              onFinalizar={() => {
                void load()
              }}
              onCombinarSuccess={() => {
                setCombinarSucessoVisivel(true)
                void load()
              }}
            />

            {totalPages > 1 && (
              <PaginationControls
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
