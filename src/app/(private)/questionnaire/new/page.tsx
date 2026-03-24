'use client'

import { colors } from '@/app/colors'
import { useState } from 'react'
import Button from '@/app/components/ui/appButton'
import DualCalendar from '@/app/components/ui/dualCalendar'
import { getLocalTimeZone, type DateValue } from '@internationalized/date'
import { Copy } from 'lucide-react'
import { toast } from '@heroui/react'

export default function NovoQuestionario() {
    const [titulo, setTitulo] = useState('')
    const [duracao, setDuracao] = useState('')
    const [calendarOpen, setCalendarOpen] = useState(false)

    const handleDateSelect = (start: DateValue, end: DateValue) => {
        const fmt = (d: DateValue) => d.toDate(getLocalTimeZone()).toLocaleDateString('pt-BR')
        setDuracao(`${fmt(start)} - ${fmt(end)}`)
        setCalendarOpen(false)
    }
    const isFilled = titulo && duracao

    return (
        <div className="w-full h-screen overflow-hidden flex flex-col" style={{ backgroundColor: colors.white }}>
            <header className="h-16 flex items-center justify-end px-6 gap-6">
                <Button className='py-1' text='Rascunho' style={{ color: colors.gray, backgroundColor: 'transparent'}} />
                <Button className='py-1' text='Vizualizar' style={{ color: colors.gray, backgroundColor: 'transparent'}} />
                <Button className='py-1 text-white' text='Copiar link' style={{ backgroundColor: colors.blue}} onPress={() => toast('LINK COPIADO PARA A ÁREA DE TRANSFERÊNCIA')} />
            </header>

            <div className="flex-1 flex items-center justify-center">
                <div className="flex flex-col items-center max-w-[600px] w-full">
                    <img className="w-[64px] h-[64px] mb-4" src="/betaProfile.png" />

                    <input
                        type="text"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        placeholder="Título aqui"
                        className="text-center text-4xl font-bold outline-none bg-transparent w-full"
                        style={{ color: colors.black, '--placeholder-color': colors.grayPlaceholder } as React.CSSProperties}
                    />

                    <div className="relative w-full flex flex-col items-center">
                        <button
                            type="button"
                            onClick={() => setCalendarOpen(!calendarOpen)}
                            className="text-center text-xl outline-none bg-transparent w-full mt-1 cursor-pointer"
                            style={{ color: duracao ? colors.grayMuted : colors.grayPlaceholder }}
                        >
                            {duracao || 'Duração aqui'}
                        </button>
                        <DualCalendar
                            isOpen={calendarOpen}
                            onClose={() => setCalendarOpen(false)}
                            onSelect={handleDateSelect}
                        />
                    </div>

                    <div className="mt-6 text-sm text-center space-y-1" style={{ color: colors.grayText }}>
                        <p><span className="font-bold" style={{ color: colors.black }}>1. Crie um título</span> para o seu Questionário</p>
                        <p><span className="font-bold" style={{ color: colors.black }}>2. Defina uma duração</span> (início e fim) para respostas</p>
                        <p><span className="font-bold" style={{ color: colors.black }}>3. Copie o link</span> / URL fornecido no botão abaixo</p>
                        <p><span className="font-bold" style={{ color: colors.black }}>4. Envie para os Emails</span> do time desejado, já está :)</p>
                    </div>

                    <Button
                        text={isFilled ? 'Copiar link' : 'Criar novo'}
                        icon={isFilled ? Copy : undefined}
                        className="mt-6"
                        isDisabled={!isFilled}
                        onPress={() => {
                            navigator.clipboard.writeText(window.location.href)
                            toast('Link copiado!')
                        }}
                        style={{ backgroundColor: isFilled ? colors.blue : colors.grayMuted }}
                    />
                </div>
            </div>
        </div>
    )
}
