import Link from 'next/link'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'

export default function SectionPricing() {
  return (
    <div className="relative z-10 flex w-full max-w-[650px] flex-col">
      <h1 className="text-[40px] font-bold leading-[1.15] sm:text-[48px] sm:leading-[1.1]" style={{ color: colors.white }}>
        Pricing
      </h1>
      <p className="mt-6 text-[20px] leading-snug sm:text-[24px]" style={{ color: colors.black }}>
        Planos pensados para empresas de diferentes portes. Entre em contato para uma proposta sob medida ao número de
        colaboradores e módulos que você precisa.
      </p>
      <p className="mt-4 text-[18px] leading-relaxed sm:text-[20px]" style={{ color: colors.gray }}>
        Sem surpresas: combinamos escopo, implementação e suporte antes de fechar. Quer conversar?
      </p>
      <div className="mt-8 w-full">
        <Link href="/cadastro">
          <Button text="Criar conta" className="text-[16px]" />
        </Link>
      </div>
    </div>
  )
}
