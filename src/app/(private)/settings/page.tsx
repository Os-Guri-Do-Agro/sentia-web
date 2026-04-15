"use client"

import { Avatar } from "@heroui/react"
import { TriangleAlert } from "lucide-react"
import Button from "@/app/components/ui/appButton"
import AppConfirmModal from "@/app/components/ui/appConfirmModal"
import { colors } from '@/app/colors'
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function Settings() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  return (
    <div
      className="w-full px-25 py-10"
      style={{
        backgroundColor: colors.white,
        minHeight: 'calc(100vh - 4rem)',
      }}
    >
      <h1 className="text-3xl text-black font-bold">Configurações</h1>

      <div className="max-w-md">
        <Avatar className="w-[64px] h-[64px] my-10">
          <Avatar.Image alt="John Doe" src="./betaProfileMan.png" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
        <div className=" flex gap-3">
          <div className="w-[32px] h-[32px] rounded-2xl flex items-center justify-center" style={{ backgroundColor: colors.pinkLight }}>
            <TriangleAlert style={{ color: colors.pink, margin: 7 }} />
          </div>

          <span className="text-black font-bold text-xl">Sua conta</span>
        </div>
        <p className="text-[#666666]">
          Atenção! Deletar a sua conta é uma ação permanente, isso resulta que todos os dados associados serão excluídos.
        </p>
        <Button text="Deletar conta" onPress={() => setIsOpen(true)} style={{ backgroundColor: '#A3211D', padding: '5px 10px', fontWeight: '600', marginTop: '20px' }} />
      </div>

      <AppConfirmModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        icon={TriangleAlert}
        title="Deletar conta!"
        description="Atenção! Deletar a sua conta é uma ação permanente, isso resulta que todos os dados associados serão excluídos."
        confirmText="Deletar conta"
        confirmStyle={{
          backgroundColor: '#A3211D',
          padding: '25px 20px',
          fontWeight: '400',
          width: '100%',
        }}
        onConfirm={() => router.push('/')}
      />
    </div>
  )
}