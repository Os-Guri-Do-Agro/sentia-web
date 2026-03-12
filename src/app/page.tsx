import Image from "next/image";
import { Button, Avatar } from '@heroui/react'
import Link from "next/link";
import { colors } from '@/app/colors'

export default function Beta() {
  return (
    <div className="w-full h-screen items-center overflow-hidden" style={{ backgroundColor: colors.pinkLight }}>
      <div className="h-[72px] flex items-center px-70 justify-between" style={{ backgroundColor: colors.white }}>
        <span className="text-3xl font-bold" style={{ color: colors.black }}>Sentia.</span>
        <div className=" flex items-center">
          <span className="font-bold" style={{ color: `${colors.black}80` }}>Contato: <span style={{ color: colors.black }}>ola@wearesentia.com.br</span></span>
        </div>
      </div>

      <div className="px-70 flex items-center justify-center flex-col gap-5 w-full h-full"> 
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
        <Link href={'/dashboard'}>
          <Button className="rounded-[8px] p-7 font-bold" style={{ backgroundColor: colors.black }}>Entrar na minha conta</Button>
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
