import { Avatar } from '@heroui/react'
import Link from "next/link";
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'

export default function Beta() {
  return (
    <div className="w-full h-screen items-center overflow-hidden" style={{ backgroundColor: colors.pinkLight }}>
      <header className="w-full" style={{ backgroundColor: colors.white }}>
        <div
          className="mx-auto grid h-[72px] w-full max-w-screen-2xl items-center gap-x-3 px-8 sm:px-10 md:px-14 lg:px-16 xl:px-20 2xl:px-28"
          style={{
            gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)',
          }}
        >
        <div className="min-w-0 justify-self-start">
          <span className="text-2xl font-bold sm:text-3xl" style={{ color: colors.black }}>
            Sentia.
          </span>
        </div>

        <nav
          className="mx-auto flex max-w-[calc(100vw-10rem)] flex-wrap items-center justify-center gap-3 sm:max-w-none sm:gap-5 lg:gap-6"
          aria-label="Principal"
        >
          {/* <Link
            href="#sobre"
            className="shrink-0 text-sm font-normal sm:text-base"
            style={{ color: colors.black }}
          >
            Sobre nós
          </Link> */}
          <span className="shrink-0 whitespace-nowrap text-sm sm:text-base">
            <span style={{ color: colors.grayMuted }}>Contato</span>
            <span style={{ color: colors.black }}> — </span>
            <a href="mailto:ola@wearesentia.com.br" className="font-normal" style={{ color: colors.black }}>
              ola@wearesentia.com.br
            </a>
          </span>
        </nav>

        <div className="flex min-w-0 shrink-0 items-center justify-end gap-2 justify-self-end">
          <Link
            href="/login"
            className="text-sm font-normal whitespace-nowrap sm:text-base"
            style={{ color: colors.black }}
          >
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className="inline-flex items-center justify-center rounded-[10px] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: colors.black }}
          >
            Criar conta
          </Link>
        </div>
        </div>
      </header>

      <div id="sobre" className="px-70 flex items-center justify-center flex-col gap-5 w-full h-full scroll-mt-[72px]"> 
        <div className="max-w-2xl flex flex-col">
        <div className="w-full mb-5">
        <Avatar className="w-[72px] h-[72px]">
          <Avatar.Image src="/betaProfile.png" alt="Perfil" />
          <Avatar.Fallback>PR</Avatar.Fallback>
        </Avatar>
        </div>

        <h1 className="font-bold text-3xl" style={{ color: colors.black }}>Olá, somos a <span style={{ color: colors.pink }}>Sentia</span>. <br /> 
        Uma plataforma especializada em adequação das empresas à normativa do Governo do Brasil NR-1.</h1>
        <p className="text-2xl mt-2" style={{ color: colors.gray }}>Se adeque à normativa de modo simples e prático colhendo insights valiosos dos seus colaboradores, tenha acesso imediato a dados estruturados com assessment de risco e tome as devidas ações.</p>

        <div className="w-full mt-5">
        <Link href="/login">
          <Button text="Entrar na minha conta" />
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
