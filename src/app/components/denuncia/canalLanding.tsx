'use client'

import { IconeInvestigacaoIndependente, IconePrazoGarantido } from '@/icons/icons'
import { Lock, ShieldCheck, TriangleAlert } from 'lucide-react'

const CONFIANCA = [
  {
    titulo: 'Confidencial',
    texto: 'Seus dados são criptografados e acessados apenas pela equipe de conformidade.',
    icone: Lock,
  },
  {
    titulo: 'Protegido de retaliações',
    texto: 'A Lei 14.457/22 proíbe qualquer punição a quem denuncia de boa-fé.',
    icone: ShieldCheck,
  },
  {
    titulo: 'Prazo garantido',
    texto: 'Toda denúncia recebe uma resposta em até 30 dias úteis.',
    icone: IconePrazoGarantido,
  },
  {
    titulo: 'Investigação independente',
    texto: 'Tratada por equipe especializada, sem interferência das áreas envolvidas.',
    icone: IconeInvestigacaoIndependente,
  },
] as const

export default function CanalLanding({
  onIniciar,
  onAcompanhar,
}: {
  onIniciar: () => void
  onAcompanhar: () => void
}) {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-6 py-8 md:px-8 lg:px-10">
      <img className="h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
      <p className="mt-3 text-base text-black lg:text-sm">Canal de denúncias</p>
      <h1 className="mt-2 max-w-[720px] text-[38px] leading-[1.12] font-bold tracking-tight text-neutral-950 md:text-[44px] lg:text-[36px]">
        Fale com segurança.
        <br />
        Você não está sozinho.
      </h1>
      <p className="mt-1 max-w-[760px] text-[17px] leading-[1.2] text-black lg:text-[15px]">
        Este canal é um espaço seguro para reportar situações que vão contra os valores da nossa
        empresa. Toda denúncia é tratada com seriedade, confidencialidade e dentro dos prazos
        previstos.
      </p>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900 lg:text-base">O que você quer fazer hoje?</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={onIniciar}
          className="cursor-pointer rounded-xl border border-neutral-200 p-4 text-left hover:bg-neutral-50"
        >
          <h3 className="text-2xl font-bold text-black lg:text-xl">Fazer uma denúncia</h3>
          <p className="mt-2 text-base leading-relaxed text-black lg:text-sm">
            Reporte uma situação que vai contra os valores da empresa.
            <br />
            Anônimo ou identificado.
          </p>
          <span className="mt-4 inline-block rounded-md bg-neutral-100 px-3 py-1.5 text-[13px] font-semibold tracking-wide text-black uppercase">
            Iniciar denúncia
          </span>
        </button>
        <button
          type="button"
          onClick={onAcompanhar}
          className="cursor-pointer rounded-xl border border-neutral-200 p-4 text-left hover:bg-neutral-50"
        >
          <h3 className="text-2xl font-bold text-black lg:text-xl">Acompanhar denúncia</h3>
          <p className="mt-2 text-base leading-relaxed text-black lg:text-sm">
            Consulte o status de uma denúncia já registrada usando o seu número de protocolo.
          </p>
          <span className="mt-4 inline-block rounded-md bg-neutral-100 px-3 py-1.5 text-[13px] font-semibold tracking-wide text-black uppercase">
            Consultar denúncia
          </span>
        </button>
      </div>

      <p className="mt-10 text-base font-medium text-neutral-900 lg:text-sm">Sobre as denuncias neste canal:</p>
      <div className="mt-3 grid gap-3 md:auto-rows-fr md:grid-cols-2">
        {CONFIANCA.map((item) => {
          const Icone = item.icone
          return (
            <article key={item.titulo} className="h-full rounded-xl bg-[#F5F5F5] px-3 py-3">
              <h3 className="flex items-center gap-2 text-[20px] font-bold text-black lg:text-lg">
                <Icone className="size-5 shrink-0" aria-hidden />
                {item.titulo}
              </h3>
              <p className="mt-1.5 text-base leading-relaxed text-neutral-600 lg:text-sm">{item.texto}</p>
            </article>
          )
        })}
      </div>

      <p className="mt-8 flex items-center gap-2 text-base text-black lg:text-sm">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5]">
          <TriangleAlert className="size-5" aria-hidden />
        </span>
        <span>
          <span className="font-bold">Atenção:</span> Em caso de emergência ou risco imediato à
          sua integridade, contacte o RH ou a ouvidoria interna diretamente.
        </span>
      </p>
    </div>
  )
}
