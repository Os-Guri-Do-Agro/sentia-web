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
  onConfirm?: () => Promise<void> | void
  confirmStyle?: React.CSSProperties
}

export default function AppConfirmModal({ isOpen, onOpenChange, icon: Icon, title, description, confirmText, onConfirm, confirmStyle }: AppConfirmModalProps) {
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
          <Modal.Dialog className="sm:max-w-[400px] flex items-center justify-center rounded-lg">
            <button onClick={() => { if (!loading) onOpenChange(false) }} className="self-end text-[#666666] text-sm font-semibold cursor-pointer py-4">Fechar</button>
            <Modal.Header className="flex items-center justify-center">
              {Icon && (
                <Modal.Icon className="w-[56px] h-[56px]" style={{ backgroundColor: '#F5F5F5' }}>
                  <Icon className="size-7" color="#666666" />
                </Modal.Icon>
              )}
              <Modal.Heading className="text-black font-bold text-xl">{title}</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p className="text-center">{description}</p>
            </Modal.Body>
            <Modal.Footer className="w-full">
              <Button
                text={loading ? 'Deletando...' : confirmText}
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
