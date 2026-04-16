'use client'

import { IconeSend } from '@/icons/icons'
import Button from '../ui/appButton'

type DesignPartnerSuccessModalProps = {
  onClose: () => void
}

export default function DesignPartnerSuccessModal({ onClose }: DesignPartnerSuccessModalProps) {
  return (
    <div
      className="fixed inset-0 z-200 flex h-dvh w-full items-center justify-center"
      role="presentation"
    >
      <div
        className="w-full max-w-[360px] rounded-[6px] bg-white px-8 pb-9 pt-10 "
        role="dialog"
        aria-modal="true"
        aria-labelledby="dp-success-title"
        aria-describedby="dp-success-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-[#F2F2F2]">
          <IconeSend className="size-14 text-black" />
        </div>
        <h2 id="dp-success-title" className="mt-2 text-center text-[32px] font-bold text-black">
          Enviado!
        </h2>
        <p id="dp-success-desc" className="text-center text-[20px] font-normal text-[#666666] mb-4">
          Responderemos em até 24h :)
        </p>

        <Button text="Ok, entendi" onPress={onClose} className={"w-full"} />

      </div>
    </div>
  )
}
