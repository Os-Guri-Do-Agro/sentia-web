"use client"

import { Modal } from "@heroui/react"
import { colors } from "@/app/colors"
import Button from "./appButton"
import { useState } from "react"

const departamentos = [
  "Acolhimento",
  "Área Administrativa",
  "Atendimento e Procedimentos",
  "Consultórios",
  "Farmácia",
  "Posto de Enfermagem",
  "Sala de Vacina",
  "Saúde Bucal",
  "Outro",
]

type AppDepartmentModalProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onConfirm?: (departamento: string) => void
}

export default function AppDepartmentModal({ isOpen, onOpenChange, onConfirm }: AppDepartmentModalProps) {
  const [selected, setSelected] = useState("")

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[400px] flex items-center justify-center rounded-lg">
            <button onClick={() => onOpenChange(false)} className="self-end text-sm font-semibold cursor-pointer py-4" style={{ color: colors.gray }}>Fechar</button>
            <Modal.Header className="flex flex-col items-start w-full mb-4">
              <Modal.Heading className="font-bold text-2xl" style={{ color: colors.black }}>Departamento</Modal.Heading>
              <p className="text-md" style={{ color: colors.grayMuted }}>Defina abaixo a que departamento este questionário pertence.</p>
            </Modal.Header>
            <Modal.Body className="w-full">
              <div className="flex flex-col gap-3 w-full">
                {departamentos.map((dep) => (
                  <label key={dep} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="departamento"
                      checked={selected === dep}
                      onChange={() => setSelected(dep)}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm" style={{ color: colors.black, fontWeight: selected === dep ? 600 : 400 }}>{dep}</span>
                  </label>
                ))}
              </div>
            </Modal.Body>
            <Modal.Footer className="w-full">
              <Button
                text="Criar 😊"
                onPress={() => onConfirm?.(selected)}
                isDisabled={!selected}
                style={{ backgroundColor: selected ? colors.black : colors.grayMuted, flex: 1, padding: '30px', fontWeight: '600', width: '100%' }}
              />
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
