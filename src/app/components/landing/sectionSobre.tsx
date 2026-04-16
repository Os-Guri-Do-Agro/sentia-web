import { Avatar } from '@heroui/react'
import Image from 'next/image'
import { colors } from '@/app/colors'

export default function SectionSobre() {
  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-0 py-6 sm:py-10">
      <header className="mb-10 flex flex-col items-center text-center sm:mb-14">
        <Avatar className="mb-4 h-13 w-13 border border-black/10 bg-white sm:h-16 sm:w-16">
          <Avatar.Image src="/betaProfileMan3.png" alt="" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
        <h2 className="text-[30px] font-medium leading-[1.1]" style={{ color: colors.black }}>
          Time Sentia
        </h2>
        <p className="text-[18px] leading-[1.1]" style={{ color: colors.black }}>
          Veja quem faz parte hoje.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
        <article className="flex flex-col">
          <h3 className="mb-4 text-[42px] font-bold leading-[1.1] sm:text-[42px]" style={{ color: colors.white }}>
            Joel Lopes, Founder e CEO.
          </h3>
          <p className="mb-6 flex-1 text-[19px] font-medium leading-[1.3]" style={{ color: colors.black }}>
            Mais de 10 anos de experiência
            em Ecossistemas Produtos digitais, dirigindo times de Produto e Design em empresas de referência como Memed,
            Glic (Afya) e Livance. Também é advisor para a Orbiteer, uma Spacetech do Reino Unido.
          </p>
          <div className="mt-auto flex flex-wrap gap-2">
            <Image src="/logoMemed.png" alt="Memed" width={137} height={32} />
            <Image src="/logoAfya.png" alt="Afya" width={137} height={32} />
          </div>
        </article>

        <article className="flex flex-col">
          <h3 className="mb-4 text-[42px] font-bold leading-[1.1] sm:text-[42px]" style={{ color: colors.white }}>
            Time de Psicólogos
          </h3>
          <p className="mb-6 flex-1 text-[19px] font-medium leading-[1.3]" style={{ color: colors.black }}>
            Nossa equipe reúne especialistas
            que estão na linha de frente da Saúde Mental em gestão de hospitais, serviços como CAPS
            e Atenção Básica, desenvolvimento organizacional, Saúde do Trabalhador e gestão de dados em Saúde Pública.
          </p>
          <div className="mt-auto flex flex-wrap gap-2">
            <Image src="/logoCaps.png" alt="CAPS" width={137} height={32} />
            <Image src="/logoSaude.png" alt="SAÚDE SUS" width={137} height={32} />
          </div>
        </article>

        <article className="flex flex-col">
          <h3 className="mb-1 text-[42px] font-bold leading-[1.1] sm:text-[42px] leading-[1.3]" style={{ color: colors.white }}>
            Engenharia <br />
            e Big Data
          </h3>
          <p className="mb-6 flex-1 text-[19px] font-medium" style={{ color: colors.black }}>
            CTO e Devs a cargo da arquitetura
            e implementação do nossos produto e IA, e uma Mestra em Pesquisa Psicológica pela Universidade
            de Oxford (Inglaterra), com especialização em  pesquisa em saúde mental.
          </p>
          <div className="mt-auto flex flex-wrap gap-2">
            <Image src="/logoOxford.png" alt="University of Oxford" width={137} height={32} />
            <Image src="/logoAws.png" alt="AWS" width={137} height={32} />
          </div>
        </article>
      </div>
    </div>
  )
}
