'use client'

import { colors } from '@/app/colors'
import { useCallback, useState } from 'react'
import Button from '@/app/components/ui/appButton'
import DualCalendar from '@/app/components/ui/dualCalendar'
import { getLocalTimeZone, type DateValue } from '@internationalized/date'
import { Copy, Loader } from 'lucide-react'
import { toast } from '@heroui/react'
import { nextClient } from '@/app/service/nextClient'
import { buildQuestionarioPublicUrl } from '@/app/service/questionarioPublicUrl'
import type { Questionario } from '@/types/models/questionario'

function extrairPayload<T>(payload: T | { data: T }): T {
    if (payload && typeof payload === 'object' && 'data' in payload) {
        return (payload as { data: T }).data
    }
    return payload as T
}

function dataCalendarioMeiaNoite(d: DateValue): string {
    const y = d.year
    const m = String(d.month).padStart(2, '0')
    const day = String(d.day).padStart(2, '0')
    return `${y}-${m}-${day}T00:00:00`
}

export default function NovoQuestionario() {
    const [titulo, setTitulo] = useState('')
    const [duracao, setDuracao] = useState('')
    const [dataInicio, setDataInicio] = useState<string | null>(null)
    const [dataFim, setDataFim] = useState<string | null>(null)
    const [calendarOpen, setCalendarOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [created, setCreated] = useState(false)
    const [urlPersonalizadaCriada, setUrlPersonalizadaCriada] = useState<string | null>(null)

    const handleDateSelect = (start: DateValue, end: DateValue) => {
        const tz = getLocalTimeZone()
        const fmt = (d: DateValue) => d.toDate(tz).toLocaleDateString('pt-BR')
        setDuracao(`${fmt(start)} - ${fmt(end)}`)
        setDataInicio(dataCalendarioMeiaNoite(start))
        setDataFim(dataCalendarioMeiaNoite(end))
        setCalendarOpen(false)
    }
    const isFilled = titulo && duracao

    const linkParaCopiar =
        urlPersonalizadaCriada?.trim() ? buildQuestionarioPublicUrl(urlPersonalizadaCriada) : ''

    const copiarLinkPublico = useCallback(async () => {
        if (!linkParaCopiar) {
            toast.warning('Crie o questionário primeiro para gerar o link.')
            return
        }
        try {
            await navigator.clipboard.writeText(linkParaCopiar)
            toast.success('Link copiado para a área de transferência.')
        } catch {
            toast.danger('Não foi possível copiar o link.')
        }
    }, [linkParaCopiar])

    const handleCreateQuest = async () => {
        setLoading(true)
        try {
            const raw = await nextClient<Questionario | { data: Questionario }>('/api/questionario/create', {
                method: 'POST',
                body: JSON.stringify({
                    titulo,
                    descricao: '',
                    dataInicio,
                    dataFim,
                    status: 'rascunho',
                    ativo: true
                }),
            })
            const questionario = extrairPayload(raw)
            const slug = questionario?.urlPersonalizada?.trim() ?? null
            setUrlPersonalizadaCriada(slug)
            setCreated(true)
            if (!slug) {
                toast.danger('Questionário criado, mas a API não retornou a URL personalizada.')
            } else {
                toast.success('Questionário criado!')
            }
        } catch (e) {
            toast.danger(e instanceof Error ? e.message : 'Erro ao criar questionário')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full h-screen overflow-hidden flex flex-col" style={{ backgroundColor: colors.white }}>
            <header className="h-16 flex items-center justify-end px-6 gap-6">
                <Button className='py-1' text='Rascunho' style={{ color: colors.gray, backgroundColor: 'transparent'}} />
                <Button className='py-1' text='Vizualizar' style={{ color: colors.gray, backgroundColor: 'transparent'}} />
                <Button
                    className="py-1 text-white"
                    text="Copiar link"
                    style={{ backgroundColor: colors.blue }}
                    isDisabled={!linkParaCopiar}
                    onPress={() => void copiarLinkPublico()}
                />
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
                        text={loading ? 'Criando...' : created ? 'Copiar link' : 'Criar novo'}
                        icon={loading ? Loader : created ? Copy : undefined}
                        className="mt-6"
                        isDisabled={!isFilled || loading}
                        onPress={created ? () => void copiarLinkPublico() : handleCreateQuest}
                        style={{ backgroundColor: loading || created ? colors.blue : isFilled ? colors.black : colors.grayMuted }}
                    />
                </div>
            </div>
        </div>
    )
}
