'use client'

import { Modal } from '@heroui/react'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'

type CombinarRelatorioAvisoModalProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export default function CombinarRelatorioAvisoModal({
  isOpen,
  onOpenChange,
}: CombinarRelatorioAvisoModalProps) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="relative flex w-full max-w-[400px] flex-col rounded-xl p-6 pt-12">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="absolute right-5 top-4 cursor-pointer text-sm font-semibold text-neutral-500 transition-colors hover:text-neutral-700"
            >
              Fechar
            </button>
            <Modal.Header className="flex flex-col items-center justify-center gap-3 text-center">
              <Modal.Heading className="text-xl font-bold text-black">Atenção</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p className="text-start text-[15px] leading-[1.35]" style={{ color: colors.black }}>
                Só é possível combinar questionários NR-1 já finalizados. Outros tipos de questionário
                e relatórios em aberto não entram na combinação.
                <br />
                Em alternativa pode esperar finalizar ou fazer esse passo manualmente.
              </p>
            </Modal.Body>
            <Modal.Footer className="w-full px-0 pt-1">
              <Button
                text="Ok, entendi"
                onPress={() => onOpenChange(false)}
                style={{
                  backgroundColor: colors.black,
                  flex: 1,
                  padding: '22px 20px',
                  fontWeight: '400',
                  width: '100%',
                }}
              />
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
