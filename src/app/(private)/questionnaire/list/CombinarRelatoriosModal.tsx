'use client'

import { useState } from 'react'
import { IconeCombinarRelatorio } from '@/icons/icons'
import { Modal } from '@heroui/react'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'

const INPUT_BORDER = '#9ec5e8'
const INPUT_CLASS_NAME =
  'w-full rounded-lg border-2 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10'

type CombinarRelatoriosModalProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCombinar?: (titulo: string) => Promise<void>
}

export default function CombinarRelatoriosModal({
  isOpen,
  onOpenChange,
  onCombinar,
}: CombinarRelatoriosModalProps) {
  const [novoNome, setNovoNome] = useState('')
  const [loading, setLoading] = useState(false)

  const tituloValido = novoNome.trim().length > 0

  async function handleCombinar() {
    const titulo = novoNome.trim()
    if (!titulo || loading) return

    setLoading(true)
    try {
      await onCombinar?.(titulo)
      setNovoNome('')
      onOpenChange(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (loading) return
        if (!open) setNovoNome('')
        onOpenChange(open)
      }}
    >
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="relative flex w-full max-w-[400px] flex-col rounded-xl p-6">
            <Modal.Header className="flex flex-col items-start justify-center gap-3 text-center">
              <Modal.Icon className="h-14 w-14" style={{ backgroundColor: '#F5F5F5' }}>
                <IconeCombinarRelatorio className="size-7 text-black" aria-hidden />
              </Modal.Icon>
              <Modal.Heading className="text-[23px] font-bold text-black">
                Combinar relatórios
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-4">
              <p className="text-start text-[15px] leading-[1.2]" style={{ color: colors.gray }}>
                As respostas de ambos os questionários serão unidas num único relatório. Os
                originais ficam arquivados e acessíveis.
              </p>
              <div>
                <label
                  htmlFor="combinar-relatorios-nome"
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: colors.black }}
                >
                  Novo nome <span aria-hidden>*</span>
                </label>
                <input
                  id="combinar-relatorios-nome"
                  type="text"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  placeholder="Defina um novo nome"
                  className={INPUT_CLASS_NAME}
                  style={{ borderColor: INPUT_BORDER, color: colors.black }}
                />
              </div>
            </Modal.Body>
            <Modal.Footer className="w-full px-0 pt-2">
              <Button
                text={loading ? 'Combinando...' : 'Combinar'}
                loading={loading}
                isDisabled={!tituloValido}
                onPress={() => void handleCombinar()}
                style={{
                  backgroundColor: colors.black,
                  flex: 1,
                  padding: '22px 18px',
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
