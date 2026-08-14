'use client'

import { useState } from 'react'
import { Avatar } from '@heroui/react'
import { ChevronDown } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { colors } from '@/app/colors'
import { IconInstagram, IconLinkedIn } from '@/icons/icons'

const FAQ_ITEMS = [
  {
    question: 'Quais os benefícios de usar a Sentia?',
    answer:
      'A Sentia transforma dados da sua empresa em exposição financeira real — mostrando exatamente quanto está em risco no seu resultado em multas, litígios e afastamentos. Com monitoramento contínuo e planos de ação prescritos automaticamente, a sua empresa deixa de descobrir o passivo quando a conta já chegou.',
  },
  {
    question: 'Como a Sentia ajuda na redução de Passivos Trabalhistas?',
    answer:
      'Identificamos e quantificamos os vetores de risco — multas NR-1, litígios trabalhistas, afastamentos INSS e turnover — antes que se tornem perdas no resultado. Cada risco tem impacto estimado em R$ e um plano de ação associado, para que a empresa atue com antecedência em vez de remediar.',
  },
  {
    question: 'A Sentia ajuda na adequação à NR-1?',
    answer:
      'Sim. A Sentia entrega adequação completa à NR-1 em até 30 dias — com mapeamento psicossocial contínuo integrado ao PGR, documentação auditável e planos de ação registrados. Para uma empresa de 200 colaboradores, isso representa até R$910.400 em multas evitadas.',
  },
] as const

function SobreHero() {
  return (
    <section
      className="flex w-full flex-col items-center px-5 py-14 text-center sm:px-8 sm:py-16 md:py-20"
      style={{ backgroundColor: colors.blueLight }}
    >
      <div className="flex flex-col items-center">
        <Avatar className="h-14 w-14 border-2 border-white bg-white sm:h-16 sm:w-16">
          <Avatar.Image src="/betaProfileMan2.png" alt="" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
        <Image src="/logoSentiaWhite.png" alt="Sentia" width={90} height={48} className="mt-2" />
      </div>

      <h1 className="mt-6 max-w-3xl text-[39px] font-extrabold leading-[1.12] tracking-tight ">
        <span style={{ color: colors.black }}>
          Compliance trabalhista e blindagem <br /> do resultado{' '}
        </span>
        <span className="font-normal text-white">em uma só solução.</span>
      </h1>

      <p
        className="mt-5 max-w-4xl text-[17px] leading-[1.35] sm:text-[19px] md:text-[20px]"
        style={{ color: colors.black }}
      >
        Através de nossa <strong>plataforma de inteligência preditiva</strong> que mapeia riscos continuamente,
        quantificamos o impacto em R$ no resultado e prescrevemos ações concretas — para que sua empresa{' '}
        <strong>atue antes que o risco vire processo.</strong>
      </p>

      <blockquote
        className="mt-10 w-full max-w-2xl rounded-2xl px-6 py-4 text-left "
        style={{ backgroundColor: 'rgba(255,255,255,0.72)' }}
      >
        <p className="text-[16px] font-medium leading-snug" style={{ color: colors.black }}>
          &ldquo;A Sentia vai além do relatório técnico de NR-1 — entrega um mapa completo de GRO e passivos trabalhistas. Ganhamos previsibilidade e conseguimos tomar ações em conjunto com os gestores. Muito intuitiva e organizada.&rdquo;
        </p>
        <footer className="mt-2 text-right text-[13px] sm:text-[14px]" style={{ color: colors.black }}>
          Gabriela C. Sousa, OSS Pirangi
        </footer>
      </blockquote>
    </section>
  )
}

function SobreTime() {
  return (
    <section
      className="flex w-full flex-col items-center px-6 py-18"
      style={{ backgroundColor: colors.blueDark }}
    >
      <header className="mb-10 flex flex-col items-center text-center sm:mb-14">
        <Avatar className="mb-4 h-14 w-14 border-2 border-white/30 bg-white sm:h-16 sm:w-16">
          <Avatar.Image src="/betaProfileMan4.png" alt="" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
        <h2 className="text-[30px] font-bold leading-[1.1] text-white sm:text-[34px]">Nosso time</h2>
        <p className="mt-1 text-[16px] leading-[1.2] text-white/90 sm:text-[18px]">
          Quem faz parte da Sentia hoje.
        </p>
      </header>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
        <article className="flex flex-col">
          <h3 className="mb-4 text-[42px] font-bold leading-[1.1] text-white">
            Joel Lopes,
            <br />
            Founder e CEO
          </h3>
          <p className="mb-6 flex-1 text-[18px] font-normal leading-[1.3] text-white">
            10+ anos de experiência em produtos digitais, dirigindo times em empresas de referência como Memed, Glic
            (Afya) e Livance. Também é advisor para a Orbiteer – Spacetech no Reino Unido.
          </p>
          <div className="mt-auto flex flex-wrap gap-4">
            <Image src="/logoMemed.png" alt="Memed" width={137} height={32} />
            <Image src="/logoAfya.png" alt="Afya" width={137} height={32} />
          </div>
        </article>

        <article className="flex flex-col">
          <h3 className="mb-4 text-[42px] font-bold leading-[1.1] text-white">
            Médicos e
            <br />
            Psicólogos
          </h3>
          <p className="mb-6 flex-1 text-[18px] font-normal leading-[1.3] text-white">
            Especialistas na linha de frente em Saúde Mental e gestão de hospitais, CAPS e Atenção Básica,
            desenvolvimento organizacional, Saúde do Trabalhador e gestão de dados em Saúde Pública.
          </p>
          <div className="mt-auto flex flex-wrap gap-4">
            <Image src="/logoCaps.png" alt="CAPS" width={137} height={32} />
            <Image src="/logoSaude.png" alt="SAÚDE" width={137} height={32} />
          </div>
        </article>

        <article className="flex flex-col">
          <h3 className="mb-4 text-[42px] font-bold leading-[1.1] text-white">
            Engenharia
            <br />
            e Big Data
          </h3>
          <p className="mb-6 flex-1 text-[18px] font-normal leading-[1.3] text-white">
            Nosso time de arquitetura, implementação e IA se juntam com Pesquisa Psicológica pela Universidade de
            Oxford trazendo um produto com alto desempenho e impacto.
          </p>
          <div className="mt-auto flex flex-wrap gap-4">
            <Image src="/logoOxford.png" alt="University of Oxford" width={137} height={32} />
            <Image src="/logoAws.png" alt="AWS" width={137} height={32} />
          </div>
        </article>
      </div>
    </section>
  )
}

function SobreFaq() {
  const [openIndexes, setOpenIndexes] = useState<number[]>([0])

  const toggle = (index: number) => {
    setOpenIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    )
  }

  return (
    <section className="flex w-full flex-col items-center bg-white px-5 py-14 sm:px-8 sm:py-16 md:py-20">
      <header className="mb-8 flex flex-col items-center text-center sm:mb-10">
        <Avatar className="mb-4 h-14 w-14 border border-black/10 bg-white sm:h-16 sm:w-16">
          <Avatar.Image src="/betaProfileMan5.png" alt="" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
        <h2 className="text-[28px] font-bold leading-[1.1] " style={{ color: colors.black }}>
          Questões frequentes
        </h2>
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = openIndexes.includes(index)
          return (
            <div
              key={item.question}
              className="overflow-hidden rounded-xl border border-neutral-400 bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(index)}
                className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
              >
                <span className="text-[18px] font-bold leading-snug" style={{ color: colors.black }}>
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  style={{ color: colors.black }}
                  aria-hidden
                />
              </button>
              {isOpen ? (
                <div className="px-4 pb-4 mt-[-15px]">
                  <p className="text-[15px] leading-[1.45] text-black">{item.answer}</p>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function SobreFooter() {
  return (
    <footer
      className="flex w-full flex-col items-center px-5 py-12 sm:px-8 sm:py-14"
      style={{ backgroundColor: colors.footerBlack }}
    >
      <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
        <Image src="/logoSentiaWhite.png" alt="Sentia" width={100} height={40} className="w-[90px] object-contain" />
        <a
          href="https://www.instagram.com/sentia.health/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white transition-opacity hover:opacity-80"
          aria-label="Instagram"
        >
          <IconInstagram className="h-6 w-6" />
        </a>
        <a
          href="https://www.linkedin.com/company/wearesentia"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white transition-opacity hover:opacity-80"
          aria-label="LinkedIn"
        >
          <IconLinkedIn className="h-6 w-6" />
        </a>
        <a
          href="mailto:ola@wearesentia.com.br"
          className="text-[14px] text-white underline underline-offset-2 transition-opacity hover:opacity-80 sm:text-[15px]"
        >
          ola@wearesentia.com.br
        </a>
      </div>

      <p className="mt-8 max-w-3xl text-center text-[12px] leading-relaxed text-white/90 sm:text-[13px]">
        Copyright ©{new Date().getFullYear()} Sentia | CNPJ 62.883.126/0001-09 | T&amp;C{' '}
        <Link href="/policy" className="underline underline-offset-2 transition-opacity hover:opacity-80">
          aqui
        </Link>
      </p>
    </footer>
  )
}

export default function SectionSobre() {
  return (
    <div className="relative z-10 min-w-0 w-full self-stretch">
      <div className="ml-[calc(50%-50vw)] w-screen max-w-[100vw]">
        <SobreHero />
        <SobreTime />
        <SobreFaq />
        <SobreFooter />
      </div>
    </div>
  )
}
