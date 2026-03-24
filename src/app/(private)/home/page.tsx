'use client'

import Appbar from "@/app/components/layout/appBar"
import { colors } from '@/app/colors'
import { Plus } from "lucide-react"
import { Card as HeroCard } from '@heroui/react'
import Button from "@/app/components/ui/appButton"
import { useRouter } from 'next/navigation'
import { useState } from "react"
import QuestList, { type Questionario } from "@/app/components/ui/questList"

export default function Home() {
    const router = useRouter()
    const [quests] = useState<Questionario[]>([
        {
            title: 'Time Enfermagem',
            data: '17 SET 2025',
            respostas: '2 respostas',
            dataFim: 'Até 12/09/25',
        },
        {
            title: 'Bloco pós operatório',
            data: '15 AGO 2025',
            respostas: '47 respostas',
            dataFim: 'Finalizado',
        },
    ])

    return (
        <div className="w-full h-screen overflow-hidden" style={{ backgroundColor: colors.white }}>
            <Appbar />
            <div className="h-full flex items-center justify-center">
                <HeroCard className="rounded-[8px] p-7 font-bold w-full max-w-5xl shadow-none">

                    <div className="mb-3 flex justify-center">
                        <img className='w-[64px] h-[64px]' src="/betaProfile.png" />
                    </div>

                    {quests.length === 0 ? (
                        <>
                            <div className="flex flex-col items-center">
                                <h3 className='text-black font-bold text-2xl'>Nenhum Questionário lançado</h3>
                                <p className='text-[#888888] text-sm font-medium'>Bora criar um e lançar? É super simples 😌</p>
                            </div>
                            <div className='mt-3 flex justify-center'>
                                <Button text="Novo questionário" icon={Plus} onPress={() => router.push('/questionnaire/new')} />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col items-center mb-6">
                                <h3 className='text-black font-bold text-2xl text-center'>Acompanhe<br />seus questionários</h3>
                                <p className='text-[#888888] text-sm font-medium mt-1'>Ou crie um novo questionário abaixo</p>
                                <Button
                                    text="Novo questionário"
                                    className="mt-4"
                                    onPress={() => router.push('/questionnaire/new')}
                                style={{ backgroundColor: colors.blue}}
                                />
                            </div>

                            <QuestList quests={quests} />
                        </>
                    )}

                </HeroCard>
            </div>
        </div>
    )
}
