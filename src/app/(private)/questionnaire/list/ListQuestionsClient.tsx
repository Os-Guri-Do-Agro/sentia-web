'use client'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { colors } from '../../../colors'
import Button from '../../../components/ui/appButton'
import QuestTableList, {
  QuestTableEmptyState,
  type Questionario as QuestTableRow,
} from '../../../components/ui/questTableList'
import { QuestionarioAtivoTabBar } from '@/app/components/ui/questList'
import type { QuestionarioListagem as QuestionarioApi } from '@/types/models/questionario'
import { nextClient } from '../../../service/nextClient'
import PaginationControls from './PaginationControls'
import { PaginatedResponse } from '@/app/service/paginetedResponse'
import { mapQuestionarioToQuestTableRow } from '@/app/service/questionarioListMap'
import AppLoading from '@/app/components/ui/appLoading'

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
        `/api/questionario/paginado?ativo=${ativo}&page=${page}&pageSize=${PAGE_SIZE}`,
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
            `/api/questionario/paginado?ativo=true&page=1&pageSize=1`,
          ),
          nextClient<PaginatedResponse<QuestionarioApi>>(
            `/api/questionario/paginado?ativo=false&page=1&pageSize=1`,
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
  const mostrarTituloENovo = hasAnyQuestionarioFinalizado === true
  const mostrarAbasFiltro = hasAnyQuestionarioFinalizado === true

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
        <div className="mb-8 w-full max-w-6xl">
          <img className="mb-3 h-[44px] w-[44px]" src="/betaProfileMan2.png" alt="" aria-hidden />
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold" style={{ color: colors.black }}>
                Seus relatórios
              </h2>
              <span className=" block text-sm font-medium" style={{ color: colors.gray }}>
                Lista completa dos seus relatórios
              </span>
            </div>
            <Link href="/questionnaire/new" className="shrink-0">
              <Button text="Novo questionário" style={{ backgroundColor: colors.blueButton }} />
            </Link>
          </div>
        </div>
      ) : null}
      {mostrarAbasFiltro ? (
        <QuestionarioAtivoTabBar
          ativo={ativo}
          onChange={setAtivoTab}
          className="w-full max-w-6xl mb-2"
        />
      ) : null}

      <div className={`w-full max-w-6xl ${listaVaziaReal && !loading ? '' : 'pb-[72px]'}`}>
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
            <QuestTableEmptyState />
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
                onPress={() => router.push('/questionnaire/new')}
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
