'use client'

import { colors } from '@/app/colors'
import { Plus } from "lucide-react"
import { Card as HeroCard } from '@heroui/react'
import Button from "@/app/components/ui/appButton"
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from "react"
import QuestList, { type QuestListItem } from "@/app/components/ui/questList"
import AppLoading from '@/app/components/ui/appLoading'
import { nextClient } from "@/app/service/nextClient"
import type { QuestionarioListagem as QuestionarioApi } from "@/types/models/questionario"
import { PaginatedResponse } from "@/app/service/paginetedResponse"
import { mapQuestionarioToQuestListItem } from '@/app/service/questionarioListMap'

const HOME_LIST_SIZE = 5

export default function Home() {

    const router = useRouter()
    const [quests, setQuests] = useState<QuestListItem[]>([])
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState<string | null>(null)
    const [ativoFiltro, setAtivoFiltro] = useState(true)

    const load = useCallback(() => {
        let cancelled = false
        setLoading(true)
        setFetchError(null)
        nextClient<PaginatedResponse<QuestionarioApi>>(
            `/api/questionario/paginado?ativo=${ativoFiltro}&page=1&pageSize=${HOME_LIST_SIZE}`,
        )
            .then((data) => { if (!cancelled) setQuests(data.data.itens.map(mapQuestionarioToQuestListItem)) })
            .catch((e) => {
                if (!cancelled) {
                    setFetchError(e instanceof Error ? e.message : 'Não foi possível carregar os questionários')
                    setQuests([])
                }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [ativoFiltro])

    useEffect(() => load(), [load])

    async function handleDelete(q: QuestListItem) {
        await nextClient<{ ok: boolean }>(`/api/questionario/${q.id}`, { method: 'DELETE' })
        load()
    }

    const vazioAbaAtivos = !loading && quests.length === 0 && ativoFiltro
    const estadoVazioHome = !loading && quests.length === 0 && ativoFiltro
    const mostrarTopoHome = !loading && (!ativoFiltro || quests.length > 0)

    return (
        <div
            className={`flex w-full justify-center overflow-x-hidden p-15 ${estadoVazioHome ? 'min-h-full items-center py-8' : 'items-start pt-4'}`}
            style={{ backgroundColor: colors.white }}
        >
                <HeroCard className="rounded-[8px] p-7 font-bold w-full max-w-5xl shadow-none">

                    {fetchError && (
                        <p className="text-center text-sm font-medium mb-4" style={{ color: '#b91c1c' }}>{fetchError}</p>
                    )}

                    {loading ? (
                        <AppLoading text="Carregando questionários..." />
                    ) : (
                        <>
                            {mostrarTopoHome ? (
                                <div className="flex flex-col items-center mb-6">
                                    <img className="w-[64px] h-[64px] mb-4" src="/betaProfileMan2.png" />

                                    <h3 className='text-black font-bold text-3xl text-center'>Acompanhe<br />seus questionários</h3>
                                    <p className='text-[#888888] text-sm font-medium mt-1'>Ou crie um novo questionário abaixo</p>
                                    <Button
                                        text="Novo questionário"
                                        className="mt-4"
                                        onPress={() => router.push('/questionnaire/new')}
                                        style={{ backgroundColor: colors.blueButton }}
                                        icon={Plus}
                                    />
                                </div>
                            ) : null}

                            <div className={estadoVazioHome ? '' : 'pb-[72px]'}>
                                <QuestList
                                    quests={quests}
                                    ativoTab={ativoFiltro}
                                    onAtivoTabChange={setAtivoFiltro}
                                    hideTabBar={vazioAbaAtivos}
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
    )
}
