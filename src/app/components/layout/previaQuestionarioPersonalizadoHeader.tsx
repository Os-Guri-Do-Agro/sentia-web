'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TriangleAlert } from 'lucide-react'
import { colors } from '@/app/colors'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import BackOnlyHeader from '@/app/components/layout/backOnlyHeader'
import { useQuestionarioPersonalizadoStore } from '@/stores/questionarioPersonalizadoStore'

export default function PreviaQuestionarioPersonalizadoHeader() {
  const router = useRouter()
  const descartarRascunho = useQuestionarioPersonalizadoStore((s) => s.descartarRascunho)
  const [sairSemSalvarAberto, setSairSemSalvarAberto] = useState(false)

  return (
    <>
      <BackOnlyHeader
        title="Prévia do questionário"
        onBack={() => setSairSemSalvarAberto(true)}
      />
      <AppConfirmModal
        isOpen={sairSemSalvarAberto}
        onOpenChange={setSairSemSalvarAberto}
        icon={TriangleAlert}
        title="Sair sem salvar"
        description={
          <>
            Deseja sair sem salvar a questão?
            <br />
            Não salvará um rascunho.
          </>
        }
        confirmText="Sair sem salvar"
        pendingText="Saindo..."
        confirmStyle={{
          backgroundColor: colors.black,
          padding: '25px 20px',
          fontWeight: '400',
          width: '100%',
        }}
        onConfirm={() => {
          descartarRascunho()
          router.push('/questionnaire/new/personalizado')
        }}
      />
    </>
  )
}
