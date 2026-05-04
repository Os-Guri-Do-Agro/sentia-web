'use client'

import { colors } from '@/app/colors'
import { ChevronRight } from "lucide-react"
import { FormEvent, useState } from 'react'
import Image from 'next/image'
import AppButton from '@/app/components/ui/appButton'
import { IconeSend } from '@/icons/icons'
import { useRouter } from 'next/navigation'
import { useCookies } from 'react-cookie'
import { privateHomePathForToken } from '@/app/service/auth'
import { nextClient } from '@/app/service/nextClient'
import { toast } from '@heroui/react'

export default function Support() {
    const MAX_LEN = 1000
    const router = useRouter()
    const [cookies] = useCookies(['token'])
    const [message, setMessage] = useState('')
    const [modalOpen, setModalOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const len = message.length
    const canSend = message.trim().length > 0

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        if (!canSend || loading) return
        const trimmed = message.trim()
        setLoading(true)
        try {
            await nextClient<any>('/api/suporte', {
                method: 'POST',
                body: JSON.stringify({ mensagem: trimmed }),
            })
            setMessage('')
            setModalOpen(true)
        } catch (err) {
            toast.danger(err instanceof Error ? err.message : 'Não foi possível enviar o feedback.')
        } finally {
            setLoading(false)
        }
    }

    const onCloseModal = () => {
        setModalOpen(false)
        router.push(privateHomePathForToken(cookies.token))
    }

    return (
        <>
            {modalOpen ? (
                <div className="mx-auto flex h-full w-full max-w-[760px] items-center justify-center px-6 py-8 sm:px-10 sm:py-10">
                    <div className="w-full max-w-[360px] rounded-[6px] bg-white px-8 pb-9 pt-10 ">
                        <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-[#F2F2F2]">
                            <IconeSend className="size-14 text-black" />
                        </div>
                        <h2 className="mt-2 text-center text-[32px] font-bold text-black">
                            Enviado!
                        </h2>
                        <p className="mb-4 text-center text-[20px] font-normal text-[#666666]">
                            Responderemos em até 24h :)
                        </p>
                        <AppButton text="Ok, entendi" onPress={onCloseModal} className="w-full" />
                    </div>
                </div>
            ) :
                <div className="relative h-full mx-auto flex justify-center max-w-[760px] flex-col rounded-2xl px-6 py-8 sm:px-10 sm:py-10">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                        <div className="shrink-0">
                            <Image
                                src="/betaProfileMan3.png"
                                alt=""
                                width={56}
                                height={56}
                                className="h-14 w-14 object-contain"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-[32px] font-semibold leading-tight text-black sm:text-[32px]">Suporte</h1>
                            <p className="text-[20px] leading-snug text-[#7E7D79] sm:text-[20px]" >
                                Entre em contato, responderemos prontamente!
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
                        <div className="relative">
                            <label htmlFor="suporte-mensagem" className="sr-only">
                                Mensagem
                            </label>
                            <textarea
                                id="suporte-mensagem"
                                name="mensagem"
                                value={message}
                                onChange={(e) => setMessage(e.target.value.slice(0, MAX_LEN))}
                                rows={4}
                                placeholder="Seu texto aqui 👋"
                                className="w-full resize-y rounded-[8px] border border-neutral-300 bg-white px-4 py-3 text-base text-black outline-none transition placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                            />
                            <span
                                className="pointer-events-none absolute bottom-3 right-5 text-sm tabular-nums text-neutral-400"
                                aria-live="polite"
                            >
                                {len}/{MAX_LEN}
                            </span>
                        </div>

                        <div className="flex justify-end">
                            <AppButton
                                type="submit"
                                text="Enviar feedback"
                                icon={ChevronRight}
                                iconPosition="right"
                                iconSize={18}
                                loading={loading}
                                isDisabled={!canSend}
                                className="rounded-[8px] px-10 py-6 font-medium text-[16px]"
                                style={
                                    canSend
                                        ? { color: colors.white }
                                        : { backgroundColor: '#c4c4c4', color: colors.gray }
                                }
                            />
                        </div>
                    </form>
                </div>
            }
        </>
    )
}