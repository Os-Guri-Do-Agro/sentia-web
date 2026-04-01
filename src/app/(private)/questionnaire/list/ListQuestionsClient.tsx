'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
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
  const searchParams = useSearchParams()
  const page = Math.max(1, Number(searchParams?.get('page') ?? '1'))

  const [quests, setQuests] = useState<QuestTableRow[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await nextClient<PaginatedResponse<QuestionarioApi>>(`/api/questionario/paginado?page=${page}&pageSize=${PAGE_SIZE}`)
      setQuests(res.data.itens.map(mapItem))
      setTotalPages(res.data.totalPages)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar relatórios')
      setQuests([])
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    load()
  }, [load])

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
    <div className="min-h-screen flex flex-col items-center p-15" style={{ backgroundColor: colors.white }}>
      <div className="flex justify-between items-start gap-2 w-full max-w-6xl mb-8">
        <div>
          <h2 className="text-3xl font-bold" style={{ color: colors.black }}>Seus Relatórios</h2>
          <span style={{ color: colors.gray }}>Lista completa dos seus relatórios 😌</span>
        </div>
        <Link href="/questionnaire/new">
          <Button text="Novo questionário" style={{ backgroundColor: colors.blue }} />
        </Link>
      </div>

      <div className="w-full max-w-6xl">
        {error && (
          <p className="text-sm mb-4" style={{ color: '#b91c1c' }}>{error}</p>
        )}
        {loading ? (
          <p className="text-sm" style={{ color: colors.grayText }}>Carregando…</p>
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
  )
}
