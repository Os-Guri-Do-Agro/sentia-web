'use client'

import Link from 'next/link'
import { Spinner } from '@heroui/react'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { colors } from '../../../colors'
import Button from '../../../components/ui/appButton'
import QuestTableList, { type Questionario as QuestTableRow } from '../../../components/ui/questTableList'
import { QuestionarioAtivoTabBar } from '@/app/components/ui/questList'
import type { Questionario as QuestionarioApi } from '@/types/models/questionario'
import { nextClient } from '../../../service/nextClient'
import PaginationControls from './PaginationControls'
import { PaginatedResponse } from '@/app/service/paginetedResponse'
import {
  formatTotalRespostas,
  getQuestionarioStatusDisplay,
} from '@/app/components/ui/questionarioStatusDisplay'
import { formatQuestionarioDataListaPtBR } from '@/app/service/questionarioDataFormat'

const PAGE_SIZE = 10

function mapItem(item: PaginatedResponse<QuestionarioApi>['data']['itens'][number]): QuestTableRow {
  const dataInicio = item.dataInicio != null ? String(item.dataInicio) : null
  const status = getQuestionarioStatusDisplay(item)
  const total = item.totalEnvios ?? 0
  return {
    id: item.id,
    nome: item.titulo,
    lancamento: formatQuestionarioDataListaPtBR(dataInicio),
    respostasLabel: formatTotalRespostas(total),
    statusLabel: status.label,
    statusVariant: status.variant,
    isFinalizado: status.isFinalizado,
    urlPersonalizada: item.urlPersonalizada?.trim() ?? '',
    ativo: item.ativo,
  }
}

export default function ListQuestionsClient() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [ativo, setAtivo] = useState(true)

  const [quests, setQuests] = useState<QuestTableRow[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setAtivoTab = useCallback((nextAtivo: boolean) => {
    setAtivo(nextAtivo)
    setPage(1)
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<PaginatedResponse<QuestionarioApi>>(
        `/api/questionario/paginado?ativo=${ativo}&page=${page}&pageSize=${PAGE_SIZE}`,
      )
      const itens = res.data.itens ?? []
      const total = typeof res.data.total === 'number' ? res.data.total : itens.length
      setQuests(itens.map(mapItem))
      setTotalPages(Math.max(1, res.data.totalPages ?? 1))
      setTotalCount(total)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar relatórios')
      setQuests([])
      setTotalPages(1)
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }, [page, ativo])

  useEffect(() => {
    load()
  }, [load])

  const listaVaziaReal = !loading && !error && totalCount === 0
  const mostrarTituloENovo = !loading && totalCount > 0
  const mostrarAbasFiltro = !loading && (totalCount > 0 || !ativo)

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
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden" style={{ backgroundColor: colors.white }}>
      <div
        className={`flex min-h-0 flex-1 w-full flex-col items-center overflow-y-auto overflow-x-hidden p-15 ${listaVaziaReal ? 'justify-center' : 'justify-start'
          }`}
      >
        {mostrarTituloENovo ? (
          <div className="mb-8 flex w-full max-w-6xl items-start justify-between gap-2">
            <div>
              <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
                Seus Relatórios
              </h2>
              <span style={{ color: colors.gray }}>Lista completa dos seus relatórios 😌</span>
            </div>
            <Link href="/questionnaire/new">
              <Button text="Novo questionário" style={{ backgroundColor: colors.blue }} />
            </Link>
          </div>
        ) : null}
        {mostrarAbasFiltro ? (
          <QuestionarioAtivoTabBar
            ativo={ativo}
            onChange={setAtivoTab}
            className="w-full max-w-6xl mb-6"
          />
        ) : null}

        <div className={`w-full max-w-6xl ${listaVaziaReal ? '' : 'pb-[72px]'}`}>
          {error && (
            <p className="text-sm mb-4" style={{ color: '#b91c1c' }}>{error}</p>
          )}
          {loading ? (
            <div
              className="flex w-full flex-col items-center justify-center gap-3 py-12"
              role="status"
              aria-live="polite"
              aria-label="Carregando relatórios"
            >
              <Spinner size="lg" color="accent" />
              <span className="text-sm font-medium" style={{ color: colors.grayText }}>
                Carregando…
              </span>
            </div>
          ) : listaVaziaReal ? (
            ativo ? (
              <div className="flex flex-col items-center py-12">
                <div className="flex flex-col items-center text-center">
                  <img className="w-[64px] h-[64px] mb-4" src="/betaProfile.png" />
                  <h3 className="text-3xl font-bold" style={{ color: colors.black }}>
                    Nenhum Questionário lançado
                  </h3>
                  <p className="mt-1 text-sm font-medium" style={{ color: '#888888' }}>
                    Bora criar um e lançar? É super simples 😌
                  </p>
                </div>
                <Button
                  className="mt-4"
                  text="Novo questionário"
                  icon={Plus}
                  style={{ backgroundColor: colors.black, color: colors.white }}
                  onPress={() => router.push('/questionnaire/new')}
                />
              </div>
            ) : (
              <p className="text-sm font-medium text-center py-12" style={{ color: colors.grayMuted }}>
                Nenhum questionário inativo.
              </p>
            )
          ) : (
            <>
              <QuestTableList
                quests={quests}
                onApagarRelatorio={handleDelete}
                onFinalizar={() => {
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
    </div>
  )
}
