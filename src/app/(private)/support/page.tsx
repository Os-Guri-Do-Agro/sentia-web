import Appbar from "@/app/components/layout/appBar"
import { CardHeader, Card as HeroCard } from '@heroui/react'
import { colors } from '@/app/colors'
import Card from "@/app/components/ui/appCard"
import { ChevronRight, LifeBuoy } from "lucide-react"
import Button from "@/app/components/ui/appButton"

export default function Support() {
    return (
        <div className="w-full h-screen overflow-hidden" style={{ backgroundColor: colors.white }}>
            <div className="">
                <Appbar />
            </div>
            <div className="h-full flex items-center justify-center">
            <HeroCard className="rounded-[8px] p-7 font-bold w-[500px] shadow-none">
        <div className="mb-3 flex justify-center">
        <div className="w-[64px] h-[64px] rounded-full flex items-center justify-center text-[0.5em] font-bold" style={{ backgroundColor: colors.pinkLight }}>
            <LifeBuoy size={32} style={{ color: colors.pink }}/>
          </div>
        </div>
        <CardHeader className="flex flex-col items-center">
            <h3 className='text-black font-bold text-2xl'>Suporte</h3>
            <p className='text-[#888888] text-sm font-medium'>Entre em contato e responderemos prontamente :)</p>
        </CardHeader>
        <div className='mt-3 flex justify-center gap-4'>
            <Button text="Enviar e-mail" icon={ChevronRight} iconPosition="right" />
            
        </div>
      </HeroCard>
            </div>
        </div>
    )
}