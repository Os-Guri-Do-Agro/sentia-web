'use client'

import { colors } from '@/app/colors'
import { Plus } from "lucide-react"
import { Card as HeroCard } from '@heroui/react'
import Button from "@/app/components/ui/appButton"
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from "react"
import QuestList, { type QuestListItem } from "@/app/components/ui/questList"
import { nextClient } from "@/app/service/nextClient"
import type { Questionario as QuestionarioApi } from "@/types/models/questionario"
import { PaginatedResponse } from "@/app/service/paginetedResponse"
import {
    formatTotalRespostas,
    getQuestionarioStatusDisplay,
} from "@/app/components/ui/questionarioStatusDisplay"
import { formatQuestionarioDataListaPtBR } from '@/app/service/questionarioDataFormat'

const HOME_LIST_SIZE = 5

function mapApiToQuestListItem(item: PaginatedResponse<QuestionarioApi>['data']['itens'][number]): QuestListItem {
    const dataInicio = item.dataInicio != null ? String(item.dataInicio) : null
    const status = getQuestionarioStatusDisplay(item)
    const total = item.totalEnvios ?? 0
    return {
        id: item.id,
        title: item.titulo,
        data: formatQuestionarioDataListaPtBR(dataInicio),
        respostasLabel: formatTotalRespostas(total),
        statusLabel: status.label,
        statusVariant: status.variant,
        isFinalizado: status.isFinalizado,
        urlPersonalizada: item.urlPersonalizada?.trim() ?? '',
    }
}

export default function Home() {

    const router = useRouter()
    const [quests, setQuests] = useState<QuestListItem[]>([])
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState<string | null>(null)

    const load = useCallback(() => {
        let cancelled = false
        setLoading(true)
        setFetchError(null)
        nextClient<PaginatedResponse<QuestionarioApi>>(`/api/questionario/paginado?page=1&pageSize=${HOME_LIST_SIZE}`)
            .then((data) => { if (!cancelled) setQuests(data.data.itens.map(mapApiToQuestListItem)) })
            .catch((e) => {
                if (!cancelled) {
                    setFetchError(e instanceof Error ? e.message : 'Não foi possível carregar os questionários')
                    setQuests([])
                }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [])

    useEffect(() => load(), [load])

    async function handleDelete(q: QuestListItem) {
        await nextClient<{ ok: boolean }>(`/api/questionario/${q.id}`, { method: 'DELETE' })
        load()
    }

    return (
        <div className="flex h-full min-h-0 w-full flex-col overflow-y-auto overflow-x-hidden" style={{ backgroundColor: colors.white }}>
            <div className="flex min-h-0 flex-1 w-full justify-center items-start pt-4">
                <HeroCard className="rounded-[8px] p-7 font-bold w-full max-w-5xl shadow-none">

                    <div className="mb-3 flex justify-center">
                        <img className='w-[64px] h-[64px]' src="/betaProfile.png" />
                    </div>

                    {fetchError && (
                        <p className="text-center text-sm font-medium mb-4" style={{ color: '#b91c1c' }}>{fetchError}</p>
                    )}

                    {loading ? (
                        <p className="text-center text-sm font-medium" style={{ color: colors.grayText }}>Carregando…</p>
                    ) : quests.length === 0 ? (
                        <>
                            <div className="flex flex-col items-center">
                                <h3 className='text-black font-bold text-3xl'>Nenhum Questionário lançado</h3>
                                <p className='text-[#888888] text-sm font-medium'>Bora criar um e lançar? É super simples 😌</p>
                            </div>
                            <div className='mt-3 flex justify-center'>
                                <Button text="Novo questionário" icon={Plus} onPress={() => router.push('/questionnaire/new')} />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col items-center mb-6">
                                <h3 className='text-black font-bold text-3xl text-center'>Acompanhe<br />seus questionários</h3>
                                <p className='text-[#888888] text-sm font-medium mt-1'>Ou crie um novo questionário abaixo</p>
                                <Button
                                    text="Novo questionário"
                                    className="mt-4"
                                    onPress={() => router.push('/questionnaire/new')}
                                    style={{ backgroundColor: colors.blue }}
                                    icon={Plus}
                                />
                            </div>

                            <div className="pb-[72px]">
                                <QuestList
                                    quests={quests}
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
    )
}
