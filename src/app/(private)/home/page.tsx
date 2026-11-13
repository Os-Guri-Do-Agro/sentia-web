'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Card as HeroCard } from '@heroui/react'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import QuestList, { type QuestListItem } from '@/app/components/ui/questList'
import AppLoading from '@/app/components/ui/appLoading'
import { nextClient } from '@/app/service/nextClient'
import { registrarCtaNovoQuestionario } from '@/app/service/registrarUsoPlataforma'
import type { QuestionarioListagem as QuestionarioApi } from '@/types/models/questionario'
import { PaginatedResponse } from '@/app/service/paginetedResponse'
import { mapQuestionarioToQuestListItem } from '@/app/service/questionarioListMap'
import { resolveHomeAba } from './constants'
import MeusPlanosAcaoTab from './MeusPlanosAcaoTab'
import PainelGeralTab from './PainelGeralTab'
import ResumoGeralCards from './ResumoGeralCards'

const HOME_LIST_SIZE = 5

function MeusQuestionariosTab() {
  const router = useRouter()
  const [quests, setQuests] = useState<QuestListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const load = useCallback(() => {
    let cancelled = false
    setLoading(true)
    setFetchError(null)
    nextClient<PaginatedResponse<QuestionarioApi>>(
      `/api/questionario/paginado?ativo=true&page=1&pageSize=${HOME_LIST_SIZE}`,
    )
      .then((data) => {
        if (!cancelled) setQuests(data.data.itens.map(mapQuestionarioToQuestListItem))
      })
      .catch((e) => {
        if (!cancelled) {
          setFetchError(e instanceof Error ? e.message : 'Não foi possível carregar os questionários')
          setQuests([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => load(), [load])

  async function handleDelete(q: QuestListItem) {
    await nextClient<{ ok: boolean }>(`/api/questionario/${q.id}`, { method: 'DELETE' })
    load()
  }

  const estadoVazioHome = !loading && quests.length === 0
  const mostrarTopoHome = !loading && quests.length > 0

  return (
    <div
      className="flex w-full justify-center overflow-x-hidden px-4 py-8 sm:px-6 lg:px-8 xl:px-10 2xl:px-12"
      style={{ backgroundColor: colors.white }}
    >
      <div className="flex w-full flex-col">
        <ResumoGeralCards semQuestionario={estadoVazioHome} />

        <div className="mx-auto w-full max-w-7xl">
          <HeroCard className="w-full rounded-[8px] p-7 font-bold shadow-none">
            {fetchError && (
              <p className="mb-4 text-center text-sm font-medium" style={{ color: '#b91c1c' }}>
                {fetchError}
              </p>
            )}

            {loading ? (
              <AppLoading text="Carregando questionários..." />
            ) : (
              <>
                {mostrarTopoHome ? (
                  <div className="mb-6 flex flex-col items-center">
                    <img className="mb-4 h-[64px] w-[64px]" src="/betaProfileMan2.png" alt="" />

                    <h3 className="text-center text-3xl font-bold text-black">
                      Seus questionários
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#888888]">
                      Acompanhe ou crie novos questionários
                    </p>
                    <Button
                      text="Novo questionário"
                      className="mt-4"
                      onPress={() => {
                        registrarCtaNovoQuestionario()
                        router.push('/questionnaire/new')
                      }}
                      style={{ backgroundColor: colors.blueButton }}
                      icon={Plus}
                    />
                  </div>
                ) : null}

                <div className={estadoVazioHome ? '' : 'pb-[72px]'}>
                  <QuestList
                    quests={quests}
                    showVerTodosLink
                    onApagarRelatorio={handleDelete}
                    onFinalizar={() => {
                      load()
                    }}
                  />
                </div>
              </>
            )}
          </HeroCard>
        </div>
      </div>
    </div>
  )
}

function HomePageInner() {
  const searchParams = useSearchParams()
  const abaAtiva = resolveHomeAba(searchParams.get('aba'))

  if (abaAtiva === 'planos-acao') return <MeusPlanosAcaoTab />
  if (abaAtiva === 'painel') return <PainelGeralTab />
  return <MeusQuestionariosTab />
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-white">
          <AppLoading />
        </div>
      }
    >
      <HomePageInner />
    </Suspense>
  )
}
