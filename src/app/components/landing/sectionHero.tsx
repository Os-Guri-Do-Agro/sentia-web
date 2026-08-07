'use client'

import { Avatar } from '@heroui/react'
import Link from 'next/link'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import { useLandingSession } from '@/app/components/landing/useLandingSession'

export default function SectionHero() {
  const { isLoggedIn, homePath } = useLandingSession()

  return (
    <div className="relative z-10 flex w-full max-w-none flex-col md:max-w-[650px]">
      <div className="mb-3 w-full sm:mb-4">
        <Avatar className="h-12 w-12 min-[390px]:h-14 min-[390px]:w-14 sm:h-16 sm:w-16 md:h-[72px] md:w-[72px]">
          <Avatar.Image src="/betaProfileMan2.png" alt="Perfil" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
      </div>

      <h1
        className="text-[32px] font-bold leading-[1.05] min-[390px]:text-[40px] sm:text-[42px] md:text-[56px] md:leading-[1.1]"
        style={{ color: colors.white }}
      >
        Olá, somos a Sentia. <br />
      </h1>
      <p
        className="mt-2 text-[22px] leading-[1.15] min-[390px]:text-[26px] sm:text-[28px] md:text-[32px] md:leading-[1.1]"
        style={{ color: colors.black }}
      >
        <b>Ajudamos empresas a reduzir Passivos Trabalhistas</b> identificando e mitigando os riscos antes que estes se
        tornem problemas financeiros.
      </p>

      <div className="mt-5 w-full sm:mt-[30px]">
        <Link href={isLoggedIn ? homePath : '/login'}>
          <Button
            text={isLoggedIn ? 'Acessar minha conta' : 'Entrar na minha conta'}
            className="text-[16px]"
          />
        </Link>
      </div>
    </div>
  )
}
