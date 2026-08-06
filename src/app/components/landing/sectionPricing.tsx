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
      <div className="grid grid-cols-1 items-center gap-6 xl:gap-14 lg:grid-cols-[420px_minmax(0,1fr)] 2xl:gap-20 2xl:lg:grid-cols-[470px_minmax(0,1fr)]">
        <article
          className="relative mt-3 2xl:mt-5 rounded-tr-[14px] rounded-bl-[14px] rounded-br-[14px] 2xl:rounded-tr-[16px] 2xl:rounded-bl-[16px] 2xl:rounded-br-[16px] border border-white/35 px-3.5 py-4.5 pt-6 lg:translate-x-6 xl:translate-x-8 2xl:translate-x-10 2xl:px-4 2xl:py-6 2xl:pt-7 text-black shadow-[0_8px_22px_rgba(76,184,230,0.20)]"
          style={{ backgroundColor: '#99E8FF' }}
        >
          <div className="absolute left-[-1] top-[-8] inline-flex -translate-y-1/2 items-center gap-2">
            <span className="inline-flex rounded-tl-[10px] rounded-tr-[10px] bg-[#99E8FF] px-2.5 py-1 text-[14px] 2xl:px-3 2xl:py-1.5 2xl:text-[16px] font-extrabold leading-none text-white">
              Oportunidade <div className="font-normal">&ensp;:D</div>
            </span>
          </div>

          <img src="./betaProfileMan2.png" alt="User" className="h-[34px] w-[34px] 2xl:h-[40px] 2xl:w-[40px]" />

          <h2 className="mt-2.5 2xl:mt-3 text-[38px] 2xl:text-[44px] font-semibold leading-[0.95] text-white">Design Partner</h2>

          <p className="mt-2.5 2xl:mt-3 text-[14px] 2xl:text-[16px] font-semibold">Total vagas:</p>
          <p className="inline-flex rounded bg-white px-2 py-0.5 text-[20px] 2xl:text-[24px] font-semibold leading-none text-[#1DA1F2]">
            Apenas 5 Vagas abertas!
          </p>

          <p className="mt-3.5 2xl:mt-4 text-[34px] 2xl:text-[40px] font-semibold leading-none text-white">
            <span>R$ 30% Off</span>
            <span className="ml-2 text-[17px] 2xl:text-[20px] font-semibold">Valor do plano anual</span>
          </p>
          <p className="mt-1.5 2xl:mt-2 text-[14px] 2xl:text-[16px] font-medium leading-none">Válido por 180 dias / Full price depois</p>

          <p className="mt-4 2xl:mt-5 text-[14px] 2xl:text-[16px] font-medium">O que esta incluido:</p>
          <ul className="mt-2.5 2xl:mt-3 space-y-2 2xl:space-y-2.5">
            {inclusos.map((item) => (
              <li key={item} className="flex items-center gap-2 text-[14px] 2xl:text-[16px] font-semibold leading-[1.22]">
                <span className="mt-0.5 inline-flex h-5 w-5 2xl:h-6 2xl:w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11px] 2xl:text-[12px] text-[#1DA1F2]">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="relative lg:translate-x-6 xl:translate-x-8 2xl:translate-x-10">
          <div
            className="pointer-events-none absolute -right-2 xl:-right-4 top-1/2 h-[240px] w-[240px] xl:h-[290px] xl:w-[290px] -translate-y-1/2 rounded-full opacity-40 blur-[2px]"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.22) 45%, rgba(255,255,255,0) 70%)',
            }}
            aria-hidden
          />

          <div className="relative">
            <img src="./logoSentiaWhite.png" alt="LogoSentiaWhite" className="w-[92px] 2xl:w-[102px]" />

            <h3 className="mt-1 text-[46px] 2xl:text-[56px] font-semibold leading-[0.95] text-white">Design Partner
              <span className="ml-2 inline-flex -translate-y-1.5 2xl:-translate-y-2 rounded bg-black px-2.5 py-1.5 2xl:px-3 2xl:py-2 text-[9px] 2xl:text-[10px] font-semibold uppercase tracking-[0.04em] text-white">
                Só 5 vagas 👋
              </span>
            </h3>


            <p className="mt-2.5 2xl:mt-3 max-w-[470px] 2xl:max-w-[510px] text-[18px] 2xl:text-[20px] font-bold leading-tight text-black">
              <span className="font-normal">Seja nosso Design Partner e ganhe</span> 30% de desconto
              no plano anual por 180 dias de acesso exclusivo.
            </p>

            <p className="mt-4 2xl:mt-5 max-w-[520px] 2xl:max-w-[560px] text-[18px] 2xl:text-[20px] leading-[1.28] text-black">
              Aqui sua opinião conta! Participe em rodadas periódicas <br />
              de feedback estruturado com nossos CEO e CTO, onde <br />
              sua voz vai estar no centro das decisões.<br />
              <strong>Não é só entrar cedo;
                É ajudar a construir.</strong>
            </p>

            <div className="mt-6 2xl:mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AppButton
                style={{ backgroundColor: '#1DA1F2', fontSize: '18px' }}
                className="2xl:text-[20px]"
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
