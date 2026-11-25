import Image from 'next/image'
import Link from 'next/link'
import { colors } from '@/app/colors'

export function BlogCta() {
  return (
    <section
      className="mt-16 rounded-2xl px-6 py-8 text-center sm:px-12 sm:py-9"
      style={{ backgroundColor: '#E8E8E8' }}
    >
      <Image
        src="/betaProfileMan2.png"
        alt=""
        width={50}
        height={50}
        className="mx-auto size-11 object-contain sm:size-13"
      />

      <h2
        className="mx-auto mt-3 max-w-5xl text-[30px] font-bold leading-tight"
        style={{ color: colors.black }}
      >
        Descubra como podemos ajudar
      </h2>

      <p
        className="mx-auto mt-2 max-w-4xl text-base font-medium leading-snug sm:text-lg"
        style={{ color: colors.black }}
      >
        Na Sentia ajudamos empresas a reduzir Passivos Trabalhistas identificando e mitigando
        os riscos antes que estes se tornem problemas financeiros.
      </p>

      <p
        className="mx-auto mt-2 max-w-6xl text-sm leading-[1.2] sm:text-base"
        style={{ color: colors.black }}
      >
        Trazemos uma camada de inteligência para o seu negócio através de uma plataforma de
        monitoramento contínuo de riscos psicossociais com tradução da exposição em R$ (multas,
        litígios, afastamentos, absenteísmo e turnover) com braço forte de compliance (inc.
        NR-1), onde cada risco identificado vira um plano de ação com dono, meta e prazo.
      </p>

      <Link
        href="/?aba=contato"
        className="mt-4 inline-flex rounded-[8px] px-5 py-2.5 text-sm font-semibold text-white"
        style={{ backgroundColor: colors.black }}
      >
        Entre em contato
      </Link>
    </section>
  )
}
