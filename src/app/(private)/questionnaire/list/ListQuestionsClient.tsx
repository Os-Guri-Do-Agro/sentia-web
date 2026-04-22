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
import { mapQuestionarioToQuestTableRow } from '@/app/service/questionarioListMap'

const PAGE_SIZE = 10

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
  /** Existe ao menos um questionário finalizado (ativo ou inativo); evita abas quando o total é zero nos dois */
  const [hasAnyQuestionarioFinalizado, setHasAnyQuestionarioFinalizado] = useState<boolean | null>(null)

  const setAtivoTab = useCallback((nextAtivo: boolean) => {
    setAtivo(nextAtivo)
    setPage(1)
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<PaginatedResponse<QuestionarioApi>>(
        `/api/questionario/paginado?ativo=${ativo}&page=${page}&pageSize=${PAGE_SIZE}&situacao=finalizado`,
      )
      const itens = res.data.itens ?? []
      const total = typeof res.data.total === 'number' ? res.data.total : itens.length
      setQuests(itens.map(mapQuestionarioToQuestTableRow))
      setTotalPages(Math.max(1, res.data.totalPages ?? 1))
      setTotalCount(total)

      if (total > 0) {
        setHasAnyQuestionarioFinalizado(true)
      } else {
        const [rAtivo, rInativo] = await Promise.all([
          nextClient<PaginatedResponse<QuestionarioApi>>(
            `/api/questionario/paginado?ativo=true&page=1&pageSize=1&situacao=finalizado`,
          ),
          nextClient<PaginatedResponse<QuestionarioApi>>(
            `/api/questionario/paginado?ativo=false&page=1&pageSize=1&situacao=finalizado`,
          ),
        ])
        const sum =
          (typeof rAtivo.data?.total === 'number' ? rAtivo.data.total : 0) +
          (typeof rInativo.data?.total === 'number' ? rInativo.data.total : 0)
        setHasAnyQuestionarioFinalizado(sum > 0)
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
  }, [page, ativo])

  useEffect(() => {
    load()
  }, [load])

  const listaVaziaReal = !loading && !error && totalCount === 0
  const mostrarTituloENovo = !loading && hasAnyQuestionarioFinalizado === true
  const mostrarAbasFiltro = !loading && hasAnyQuestionarioFinalizado === true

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
      <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-start overflow-y-auto overflow-x-hidden p-15">
        {mostrarTituloENovo ? (
          <div className="mb-8 flex w-full max-w-6xl items-start justify-between gap-2">
            <div>
              <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
                Seus Relatórios
              </h2>
              <span style={{ color: colors.gray }}>Lista completa dos seus relatórios 😌</span>
            </div>
            <Link href="/questionnaire/new">
              <Button text="Novo questionário" style={{ backgroundColor: colors.blueButton }} />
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
                  <img className="w-[64px] h-[64px] mb-4" src="/betaProfileMan2.png" />

                  <h3 className="text-black font-bold text-2xl text-center">Ainda sem <br /> Questionários</h3>
                  <p className="text-[#888888] text-sm font-medium mt-1">Vamos criar agora? É super simples!</p>

                </div>
                <Button
                  className="mt-4"
                  text="Novo questionário"
                  icon={Plus}
                  onPress={() => router.push('/questionnaire/new')}
                  style={{ backgroundColor: colors.blueButton, color: colors.white }}
                />
              </div>
            ) : (
              <p className="w-full py-8 text-sm font-medium text-start" style={{ color: colors.grayMuted }}>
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
