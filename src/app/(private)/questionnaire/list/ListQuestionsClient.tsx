'use client'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { colors } from '../../../colors'
import Button from '../../../components/ui/appButton'
import QuestTableList, { type Questionario as QuestTableRow } from '../../../components/ui/questTableList'
import type { Questionario as QuestionarioApi } from '@/types/models/questionario'
import { nextClient } from '../../../service/nextClient'
import PaginationControls from './PaginationControls'
import { PaginatedResponse } from '@/app/service/paginetedResponse'
import {
  formatTotalRespostas,
  getQuestionarioStatusDisplay,
} from '@/app/components/ui/questionarioStatusDisplay'

const PAGE_SIZE = 10

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
}

function mapItem(item: PaginatedResponse<QuestionarioApi>['data']['itens'][number]): QuestTableRow {
  const dataInicio = item.dataInicio != null ? String(item.dataInicio) : null
  const status = getQuestionarioStatusDisplay(item)
  const total = item.totalEnvios ?? 0
  return {
    id: item.id,
    nome: item.titulo,
    lancamento: formatDate(dataInicio),
    respostasLabel: formatTotalRespostas(total),
    statusLabel: status.label,
    statusVariant: status.variant,
    isFinalizado: status.isFinalizado,
    urlPersonalizada: item.urlPersonalizada?.trim() ?? '',
  }
}

export default function ListQuestionsClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = Math.max(1, Number(searchParams?.get('page') ?? '1'))

  const [quests, setQuests] = useState<QuestTableRow[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<PaginatedResponse<QuestionarioApi>>(`/api/questionario/paginado?page=${page}&pageSize=${PAGE_SIZE}`)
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
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  const listaVaziaReal = !loading && !error && totalCount === 0
  const mostrarCabecalhoRelatorios = !loading && !listaVaziaReal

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
    <div className="flex h-full min-h-0 w-full flex-col" style={{ backgroundColor: colors.white }}>
      <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto p-15">
        {mostrarCabecalhoRelatorios ? (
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

        <div className="w-full max-w-6xl">
          {error && (
            <p className="text-sm mb-4" style={{ color: '#b91c1c' }}>{error}</p>
          )}
          {loading ? (
            <p className="text-sm" style={{ color: colors.grayText }}>Carregando…</p>
          ) : listaVaziaReal ? (
            <div className="flex flex-col items-center py-12">
              <div className="flex flex-col items-center text-center">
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
                style={{ backgroundColor: colors.blue }}
                onPress={() => router.push('/questionnaire/new')}
              />
            </div>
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
                <PaginationControls page={page} totalPages={totalPages} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
