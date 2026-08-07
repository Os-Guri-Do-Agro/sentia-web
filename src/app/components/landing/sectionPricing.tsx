'use client'

import AppButton from '../ui/appButton'
import { useRouter } from 'next/navigation'

export default function SectionPricing() {
  const router = useRouter()

  const inclusos = [
    'Acesso integral e grátis a módulos versão Beta.',
    'Participação em rodadas periódicas de feedback estruturado com nossos CEO e CTO.',
    'Disponibilidade para servir como referência em vendas futuras.',
    'Case público (nome, logo, depoimento).',
  ]

  return (
    <section className="relative z-10 w-full max-w-[980px] 2xl:max-w-[1100px]">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[420px_minmax(0,1fr)] lg:items-center lg:gap-6 xl:gap-14 2xl:gap-20 2xl:lg:grid-cols-[470px_minmax(0,1fr)]">
        <article
          className="relative mt-8 w-full rounded-tr-[14px] rounded-bl-[14px] rounded-br-[14px] border border-white/35 px-4 py-4.5 pt-6 text-black shadow-[0_8px_22px_rgba(76,184,230,0.20)] sm:mt-3 2xl:mt-5 2xl:rounded-tr-[16px] 2xl:rounded-bl-[16px] 2xl:rounded-br-[16px] 2xl:px-4 2xl:py-6 2xl:pt-7 lg:translate-x-6 xl:translate-x-8 2xl:translate-x-10"
          style={{ backgroundColor: '#99E8FF' }}
        >
          <div className="absolute left-[-1] top-[-8] inline-flex -translate-y-1/2 items-center gap-2">
            <span className="inline-flex rounded-tl-[10px] rounded-tr-[10px] bg-[#99E8FF] px-2.5 py-1 text-[14px] font-extrabold leading-none text-white 2xl:px-3 2xl:py-1.5 2xl:text-[16px]">
              Oportunidade <div className="font-normal">&ensp;:D</div>
            </span>
          </div>

          <img src="./betaProfileMan2.png" alt="User" className="h-[34px] w-[34px] 2xl:h-[40px] 2xl:w-[40px]" />

          <h2 className="mt-2.5 text-[34px] font-semibold leading-[0.95] text-white sm:text-[38px] 2xl:mt-3 2xl:text-[44px]">
            Design Partner
          </h2>

          <p className="mt-2.5 text-[14px] font-semibold 2xl:mt-3 2xl:text-[16px]">Total vagas:</p>
          <p className="inline-flex rounded bg-white px-2 py-0.5 text-[18px] font-semibold leading-none text-[#1DA1F2] sm:text-[20px] 2xl:text-[24px]">
            Apenas 5 Vagas abertas!
          </p>

          <p className="mt-3.5 text-[30px] font-semibold leading-none text-white sm:text-[34px] 2xl:mt-4 2xl:text-[40px]">
            <span>R$ 30% Off</span>
            <span className="ml-2 text-[16px] font-semibold sm:text-[17px] 2xl:text-[20px]">Valor do plano anual</span>
          </p>
          <p className="mt-1.5 text-[14px] font-medium leading-none 2xl:mt-2 2xl:text-[16px]">
            Válido por 180 dias / Full price depois
          </p>

          <p className="mt-4 text-[14px] font-medium 2xl:mt-5 2xl:text-[16px]">O que esta incluido:</p>
          <ul className="mt-2.5 space-y-2 2xl:mt-3 2xl:space-y-2.5">
            {inclusos.map((item) => (
              <li key={item} className="flex items-start gap-2 text-[14px] font-semibold leading-[1.22] 2xl:text-[16px]">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] text-[#1DA1F2] 2xl:h-6 2xl:w-6 2xl:text-[12px]">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="relative w-full pb-6 lg:translate-x-6 lg:pb-0 xl:translate-x-8 2xl:translate-x-10">
          <div
            className="pointer-events-none absolute -right-2 top-1/2 hidden h-[240px] w-[240px] -translate-y-1/2 rounded-full opacity-40 blur-[2px] lg:block xl:-right-4 xl:h-[290px] xl:w-[290px]"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.22) 45%, rgba(255,255,255,0) 70%)',
            }}
            aria-hidden
          />

          <div className="relative w-full">
            <img src="./logoSentiaWhite.png" alt="LogoSentiaWhite" className="w-[92px] 2xl:w-[102px]" />

            <h3 className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[36px] font-semibold leading-[1.05] text-white sm:text-[42px] md:text-[46px] 2xl:text-[56px] 2xl:leading-[0.95]">
              Design Partner
              <span className="inline-flex rounded bg-black px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-white 2xl:px-3 2xl:py-2 2xl:text-[10px]">
                Só 5 vagas 👋
              </span>
            </h3>

            <p className="mt-2.5 w-full max-w-none text-[18px] font-bold leading-tight text-black sm:text-[18px] md:max-w-[470px] 2xl:mt-3 2xl:max-w-[510px] 2xl:text-[20px]">
              <span className="font-normal">Seja nosso Design Partner e ganhe</span> 30% de desconto no plano anual por
              180 dias de acesso exclusivo.
            </p>

            <p className="mt-4 w-full max-w-none text-[18px] leading-[1.28] text-black md:max-w-[520px] 2xl:mt-5 2xl:max-w-[560px] 2xl:text-[20px]">
              Aqui sua opinião conta! Participe em rodadas periódicas de feedback estruturado com nossos CEO e CTO,
              onde sua voz vai estar no centro das decisões.{' '}
              <strong>
                Não é só entrar cedo;
                É ajudar a construir.
              </strong>
            </p>

            <div className="mt-6 flex w-full flex-col gap-3 2xl:mt-8 sm:flex-row sm:items-center">
              <AppButton
                style={{ backgroundColor: '#1DA1F2', fontSize: '18px' }}
                className="w-full sm:w-auto 2xl:text-[20px]"
                text="Quero esta oportunidade!"
                onPress={() => router.push('/design-partner')}
              />
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
