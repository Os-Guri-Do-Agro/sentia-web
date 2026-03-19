'use client'

import { colors } from '@/app/colors'
import { useState } from 'react'
import Button from '@/app/components/ui/appButton'
import AppDepartmentModal from '@/app/components/ui/appDepartmentModal'

export default function NovoQuestionario() {
    const [titulo, setTitulo] = useState('')
    const [duracao, setDuracao] = useState('')
    const [modalOpen, setModalOpen] = useState(false)
    const isFilled = titulo && duracao

    return (
        <div className="w-full h-screen overflow-hidden flex flex-col" style={{ backgroundColor: colors.white }}>
            {/* Top bar */}
            <header className="h-16 flex items-center justify-end px-6 gap-6">
                <button
                    className="text-sm font-medium px-4 py-1.5 rounded-md border"
                    style={{ borderColor: colors.grayLight, color: colors.black }}
                >
                    Rascunho
                </button>
                <button className="text-sm font-medium" style={{ color: colors.grayMuted }}>
                    Visualizar
                </button>
                <button className="text-sm font-medium" style={{ color: colors.grayMuted }}>
                    Copiar link
                </button>
            </header>

            {/* Content */}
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

                    <input
                        type="text"
                        value={duracao}
                        onChange={(e) => setDuracao(e.target.value)}
                        placeholder="Duração aqui"
                        className="text-center text-xl outline-none bg-transparent w-full mt-1"
                        style={{ color: colors.grayMuted }}
                    />

                    <div className="mt-6 text-sm text-center space-y-1" style={{ color: colors.grayText }}>
                        <p><span className="font-bold" style={{ color: colors.black }}>1. Crie um título</span> para o seu Questionário</p>
                        <p><span className="font-bold" style={{ color: colors.black }}>2. Defina uma duração</span> (início e fim) para respostas</p>
                        <p><span className="font-bold" style={{ color: colors.black }}>3. Copie o link</span> / URL fornecido no botão abaixo</p>
                        <p><span className="font-bold" style={{ color: colors.black }}>4. Envie para os Emails</span> do time desejado, já está :)</p>
                    </div>

                    <Button
                        text="Criar novo"
                        className="mt-6"
                        isDisabled={!isFilled}
                        onPress={() => setModalOpen(true)}
                        style={{ backgroundColor: isFilled ? colors.black : colors.grayMuted }}
                    />
                </div>
            </div>
            <AppDepartmentModal
                isOpen={modalOpen}
                onOpenChange={setModalOpen}
                onConfirm={(dep) => {
                    setModalOpen(false)
                    console.log('Departamento:', dep)
                }}
            />
        </div>
    )
}
