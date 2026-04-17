import { Avatar } from '@heroui/react'
import Link from 'next/link'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'

export default function SectionHero() {
  return (
    <div className="relative z-10 flex w-full max-w-[650px] flex-col">
      <div className="mb-4 w-full">
        <Avatar className="h-[72px] w-[72px]">
          <Avatar.Image src="/betaProfileMan2.png" alt="Perfil" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
      </div>

      <h1 className="text-[56px] font-bold leading-[1.1]" style={{ color: colors.white }}>
        Olá, somos a Sentia. <br />
      </h1>
      <p className="mt-2 text-[32px] leading-[1.1]" style={{ color: colors.black }}>
        <b>Ajudamos empresas a reduzir Custos Trabalhistas</b> identificando e mitigando os riscos antes que estes se
        tornem problemas financeiros.
      </p>

      <div className="mt-[30px] w-full">
        <Link href="/login">
          <Button text="Entrar na minha conta" className="text-[16px]" />
        </Link>
      </div>
    </div>
  )
}
