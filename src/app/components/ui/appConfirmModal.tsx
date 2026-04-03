"use client"

import { Modal } from "@heroui/react"
import { LucideIcon, Loader } from "lucide-react"
import Button from "./appButton"
import { ReactNode, useState } from "react"

type AppConfirmModalProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  icon?: LucideIcon
  title: string
  description: ReactNode
  confirmText: string
  /** Texto do botão enquanto `onConfirm` está em execução (padrão: "Deletando..."). */
  pendingText?: string
  onConfirm?: () => Promise<void> | void
  confirmStyle?: React.CSSProperties
  descriptionClassName?: string
}

export default function AppConfirmModal({
  isOpen,
  onOpenChange,
  icon: Icon,
  title,
  description,
  confirmText,
  pendingText,
  onConfirm,
  confirmStyle,
  descriptionClassName,
}: AppConfirmModalProps) {
  const [loading, setLoading] = useState(false)

  async function handleConfirm() {
    setLoading(true)
    try {
      await onConfirm?.()
      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={(open) => { if (!loading) onOpenChange(open) }}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="relative flex w-full max-w-[400px] flex-col rounded-xl p-6 pt-12">
            <button
              type="button"
              onClick={() => { if (!loading) onOpenChange(false) }}
              className="absolute right-5 top-4 cursor-pointer text-sm font-semibold text-neutral-500 transition-colors hover:text-neutral-700"
            >
              Fechar
            </button>
            <Modal.Header className="flex flex-col items-center justify-center gap-3 text-center">
              {Icon && (
                <Modal.Icon className="h-14 w-14" style={{ backgroundColor: '#F5F5F5' }}>
                  <Icon className="size-7" color="#666666" />
                </Modal.Icon>
              )}
              <Modal.Heading className="text-black font-bold text-xl">{title}</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p className={descriptionClassName ?? 'text-center text-[#666666]'}>{description}</p>
            </Modal.Body>
            <Modal.Footer className="w-full px-0 pt-2">
              <Button
                text={loading ? (pendingText ?? 'Deletando...') : confirmText}
                icon={loading ? Loader : undefined}
                isDisabled={loading}
                onPress={handleConfirm}
                style={{ backgroundColor: '#A3211D', flex: 1, padding: '30px', fontWeight: '600', width: '100%', ...confirmStyle }}
              />
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
