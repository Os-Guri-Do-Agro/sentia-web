'use client'

import Appbar from "@/app/components/layout/appBar"
import { colors } from '@/app/colors'
import Card from "@/app/components/ui/appCard"
import { Plus } from "lucide-react"
import { CardHeader, Card as HeroCard } from '@heroui/react'
import Button from "@/app/components/ui/appButton"
import { useRouter } from 'next/navigation'


export default function Home() {
    const router = useRouter()
    return (
        <div className="w-full h-screen overflow-hidden" style={{ backgroundColor: colors.white }}>
            <div className="">
                <Appbar />
            </div>
            <div className="h-full flex items-center justify-center">
            <HeroCard className="rounded-[8px] p-7 font-bold w-[500px] shadow-none">
        <div className="mb-3 flex justify-center">
            <img className='w-[64px] h-[64px]' src="/betaProfile.png" />
        </div>
        <CardHeader className="flex flex-col items-center">
            <h3 className='text-black font-bold text-2xl'>Nenhum Questionário lançado</h3>
            <p className='text-[#888888] text-sm font-medium'>Bora criar um e lançar? É super simples 😌</p>
        </CardHeader>
        <div className='mt-3 flex justify-center gap-4'>
            <Button text="Novo questionário" icon={Plus} onPress={() => router.push('/questionario/novo')} />
            
        </div>
      </HeroCard>
            </div>
        </div>
    )
}