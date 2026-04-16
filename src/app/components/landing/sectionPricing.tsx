'use client'

import AppButton from '../ui/appButton'
import { useRouter } from 'next/navigation'

export default function SectionPricing() {

  const router = useRouter()

  const inclusos = [
    'Acesso integral a versao Beta',
    'Case publico (nome, logo, depoimento)',
    'Participacao em rodadas periodicas de feedback estruturado.',
    'Disponibilidade para servir como referencia em vendas futuras',
  ]

  return (
    <section className="relative z-10 w-full max-w-[1100px]">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[470px_minmax(0,1fr)] lg:gap-16">
        <article
          className="relative mt-5 rounded-tr-[16px] rounded-bl-[16px]  rounded-br-[16px] border border-white/35 px-4 py-4 pt-7 text-black shadow-[0_10px_26px_rgba(76,184,230,0.20)]"
          style={{ backgroundColor: '#99E8FF' }}
        >
          <div className="absolute left-[-1] top-[-8] inline-flex -translate-y-1/2 items-center gap-2">
            <span className="inline-flex rounded-tl-[10px] rounded-tr-[10px] bg-[#99E8FF] px-3 py-1.5 text-[16px] font-extrabold leading-none text-white">
              Oportunidade <div className="font-normal">&ensp;:D</div>
            </span>
          </div>

          <img src="./betaProfileMan2.png" alt="User" className="h-[40px] w-[40px]" />

          <h2 className="mt-3 text-[44px] font-semibold leading-[0.95] text-white">Design Partner</h2>

          <p className="mt-3 text-[16px] font-semibold">Total vagas:</p>
          <p className="inline-flex rounded bg-white/70 px-2 py-0.5 text-[24px] font-semibold leading-none text-[#1DA1F2]">
            Apenas 5 Vagas abertas!
          </p>

          <p className="mt-4 text-[40px] font-semibold leading-none text-white">
            <span>R$ 40% Off</span>
            <span className="ml-2 text-[20px] font-semibold">Valor do plano anual</span>
          </p>
          <p className="mt-2 text-[16px] font-medium leading-none">Acesso por 180 dias / Full price depois</p>

          <p className="mt-5 text-[16px] font-medium">O que esta incluido:</p>
          <ul className="mt-3 space-y-2.5">
            {inclusos.map((item) => (
              <li key={item} className="flex items-center gap-2 text-[16px] font-semibold leading-[1.22]">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[12px] text-[#1DA1F2]">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="relative">
          <div
            className="pointer-events-none absolute -right-4 top-1/2 h-[290px] w-[290px] -translate-y-1/2 rounded-full opacity-40 blur-[2px]"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.22) 45%, rgba(255,255,255,0) 70%)',
            }}
            aria-hidden
          />

          <div className="relative">
            <img src="./logoSentiaWhite.png" alt="LogoSentiaWhite" className=" w-[102px]" />

            <h3 className="mt-1 text-[56px] font-semibold leading-[0.95] text-white">Design Partner
              <span className="ml-2 inline-flex -translate-y-2 rounded bg-black px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.04em] text-white">
                Só 5 vagas 👋
              </span>
            </h3>


            <p className="mt-3 max-w-[510px] text-[20px] font-bold leading-tight text-black">
              Seja nosso Design Partner e ganhe 40% de desconto
              no plano anual por 180 diase acesso antecipado.
            </p>

            <p className="mt-5 max-w-[560px] text-[20px] leading-[1.28] text-black">
              Mas mais do que isso: você vai moldar a versão Beta <br />
              ao lado do nosso time — feedback direto com o CEO <br />
              e CTO, suavoz vai estar no centro das decisões. <br />
              <strong>Não é só entrar cedo;<br />
                É ajudar a construir.</strong>
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AppButton style={{ backgroundColor: '#1DA1F2', fontSize: '20px' }} text="Quero esta oportunidade!" onPress={() => router.push('/design-partner')} />
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
