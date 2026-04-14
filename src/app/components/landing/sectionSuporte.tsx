import Link from 'next/link'
import { colors } from '@/app/colors'

export default function SectionSuporte() {
  return (
    <div className="relative z-10 flex w-full max-w-[650px] flex-col">
      <h1 className="text-[40px] font-bold leading-[1.15] sm:text-[48px] sm:leading-[1.1]" style={{ color: colors.white }}>
        Suporte
      </h1>
      <p className="mt-6 text-[20px] leading-snug sm:text-[24px]" style={{ color: colors.black }}>
        Estamos aqui para ajudar no uso da plataforma, dúvidas sobre questionários e boas práticas de privacidade e
        LGPD no contexto de saúde ocupacional.
      </p>
      <p className="mt-4 text-[18px] leading-relaxed sm:text-[20px]" style={{ color: colors.gray }}>
        Clientes logados podem abrir solicitações pela área logada. Para outros assuntos, use os canais oficiais da
        Sentia.
      </p>
      <Link
        href="/login"
        className="mt-8 inline-block text-[18px] font-medium underline underline-offset-4 transition-opacity hover:opacity-80"
        style={{ color: colors.black }}
      >
        Acessar minha conta
      </Link>
    </div>
  )
}
