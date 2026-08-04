'use client'

import Image from 'next/image'
import { FormEvent, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { colors } from '@/app/colors'
import ModalEnviado from '@/app/components/modal-enviado/modalEnviado'
import AppButton from '@/app/components/ui/appButton'

const MAX_LEN = 1000

type SectionSuporteProps = {
  onModalClose?: () => void
}

export default function SectionSuporte({ onModalClose }: SectionSuporteProps) {
  const [message, setMessage] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const len = message.length
  const canSend = message.trim().length > 0

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSend) return
    setModalOpen(true)
    setMessage('')
  }

  const onCloseModal = () => {
    setModalOpen(false)
    onModalClose?.()
  }

  return (
    <>
      {modalOpen ? <ModalEnviado onClose={onCloseModal} /> :
        <div className="relative z-10 mx-auto flex w-full max-w-[760px] flex-col rounded-2xl px-6 py-8 sm:px-10 sm:py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <div className="shrink-0">
              <Image
                src="/betaProfileMan6.png"
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-[32px] font-semibold leading-tight text-black sm:text-[32px]">Contato</h1>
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
