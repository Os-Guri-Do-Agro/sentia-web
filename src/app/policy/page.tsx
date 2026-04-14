import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import { colors } from '@/app/colors'

const pageShell = 'mx-auto w-full max-w-4xl px-4 sm:px-6 lg:max-w-5xl lg:px-8'

export const metadata: Metadata = {
  title: 'Política de privacidade e uso da plataforma | Sentia',
  description:
    'Política de Privacidade e Segurança da Informação e Política de Uso da Plataforma Sentia.',
}

function ArticleHero({ title, intro }: { title: string; intro: ReactNode }) {
  return (
    <div>
      <h1 className="text-[30px] font-bold leading-tight sm:text-3xl lg:text-[2rem]" style={{ color: colors.black }}>
        {title}
      </h1>
      <div className="mt-6 text-md leading-relaxed sm:text-[15px] lg:text-base" style={{ color: colors.gray }}>
        {intro}
      </div>
    </div>
  )
}

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-base font-bold sm:text-lg" style={{ color: colors.black }}>
        {title}
      </h2>
      <div className="space-y-3 text-md leading-relaxed sm:text-[15px]" style={{ color: colors.gray }}>
        {children}
      </div>
    </section>
  )
}

export default function PolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-neutral-200/80 bg-white">
        <div className={`grid h-14 grid-cols-[1fr_auto_1fr] items-center sm:h-16 ${pageShell}`}>
          <Link
            href="/"
            className="justify-self-start flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-70"
            style={{ color: colors.black }}
          >
            <ArrowLeft className="size-[22px] shrink-0" strokeWidth={2} aria-hidden />
            Voltar
          </Link>
          <span className="flex justify-center">
            <Image
              src="/logoSentiaBlack.png"
              alt="Sentia"
              width={150}
              height={48}
              className="h-7 w-[75px] object-contain"
              priority
            />
          </span>
          <span className="justify-self-end" aria-hidden />
        </div>
      </header>

      <main className={`py-10 sm:py-14 ${pageShell}`}>
        <article>
          <ArticleHero
            title="Política de Privacidade e Segurança da Informação"
            intro={
              <>
                A Sentia valoriza a sua privacidade e a proteção de seus dados pessoais.
                Nosso compromisso é garantir que todas as informações fornecidas por você sejam tratadas
                de forma transparente, segura e em conformidade com a Lei Geral de Proteção de Dados Pessoais
                (LGPD - Lei nº 13.709/2018).
              </>
            }
          />

          <SectionBlock title="Quais dados são considerados pessoais?">
            <p>
              Dados pessoais são informações que podem identificá-lo, direta ou indiretamente, como nome, CPF,
              endereço, telefone, e-mail, além de respostas de questionários que possam eventualmente estar associados a você,
              sempre de forma anonimizada, conforme previsto na LGPD.
            </p>
          </SectionBlock>

          <SectionBlock title="A Sentia é Controladora ou Operadora de Dados?">
            <p>
              A Sentia atua como controladora de seus dados pessoais, ou seja, é responsável por decidir como,
              por que e porquanto tempo eles serão utilizados, sempre respeitando a legislação vigente.
            </p>
          </SectionBlock>

          <SectionBlock title="Quais dados a Sentia coleta?">
            <p>
              Coletamos informações necessárias para a operação da plataforma, como respostas aos questionários,
              informações de login, cookies e dados técnicos de navegação, que permanecem completamente anonimizada,
              de acordo com a LGPD.
            </p>
          </SectionBlock>

          <SectionBlock title="Para que utilizamos seus dados pessoais?">
            <p>
              Utilizamos seus dados para facilitar o processo de adequação à NR-1, gerar relatórios de risco, oferecer
              sugestões de ações, melhorar nossos serviços e garantir a segurança e integridade da plataforma.
            </p>
          </SectionBlock>

          <SectionBlock title="Com quem compartilhamos seus dados pessoais?">
            <p>
              Não compartilhamos seus dados pessoais com terceiros, exceto quando necessário para a prestação de
              serviços essenciais, em cumprimento à lei ou por ordem judicial. Todo o tratamento é feito em conformidade
              com a LGPD, e seus dados permanecem anonimizados durante o processo.
            </p>
          </SectionBlock>

          <SectionBlock title="Por quanto tempo retemos seus dados pessoais?">
            <p>
              Mantemos seus dados pelo tempo necessário para cumprir as finalidades aqui descritas, respeitando
              requisitos legais e regulatórios. Após esse período, seus dados são eliminados de forma segura.
            </p>
          </SectionBlock>

          <SectionBlock title="Como protegemos seus dados pessoais?">
            <p>
              Adotamos medidas técnicas, administrativas e organizacionais capazes de proteger seus dados pessoais
              contra acesso não autorizado, uso indevido, divulgação, alteração ou destruição, em conformidade com a
              LGPD e as melhores práticas de segurança da informação.
            </p>
          </SectionBlock>

          <SectionBlock title="Disposições finais">
            <p>
              Essa política pode ser atualizada periodicamente, e qualquer mudança será comunicada de forma transparente.
              Ao utilizar a plataforma Sentia, você concorda com os termos aqui descritos.
            </p>
          </SectionBlock>
        </article>

        <article className="mt-16 border-t border-neutral-200 pt-16 sm:mt-20 sm:pt-20">
          <ArticleHero
            title="Política de Uso da Plataforma"
            intro={
              <>
                Ao utilizar a plataforma Sentia, você concorda com os seguintes termos e condições de uso,
                que visam garantir uma experiência segura, responsável e de acordo com a legislação vigente.
              </>
            }
          />

          <SectionBlock title="Uso responsável">
            <p>
              Você se compromete a utilizar a plataforma apenas para fins legais e de acordo com as finalidades previstas,
              especialmente relacionadas à adequação à NR-1 e ao manejo de informações de acordo com a LGPD.
            </p>
          </SectionBlock>

          <SectionBlock title="Confidencialidade e anonimato">
            <p>
              A plataforma foi desenvolvida para garantir a anonimização total das respostas dos colaboradores,
              de forma a proteger seus dados pessoais e assegurar a privacidade. Você concorda em não tentar
              identificar ou obter informações pessoais de outros usuários.
            </p>
          </SectionBlock>

          <SectionBlock title="Dados fornecidos">
            <p>
              As informações inseridas na plataforma devem ser verdadeiras, precisas e atualizadas.
              Você é responsável por manter a confidencialidade de suas credenciais de acesso e por todas as
              atividades realizadas na sua conta.
            </p>
          </SectionBlock>

          <SectionBlock title="Proibição de uso indevido">
            <p>
              É proibido utilizar a plataforma para fins ilegais, difamatórios, difusos de conteúdo ilícito,
              discriminatório, ofensivo ou que viole direitos de terceiros.
            </p>
          </SectionBlock>

          <SectionBlock title="Propriedade intelectual">
            <p>
              Todos os direitos de propriedade intelectual relacionados à plataforma, tecnologia, conteúdo e
              materiais utilizados permanecem de propriedade da Sentia ou de seus licenciadores. Você tem autorização
              limitada para utilizar a plataforma apenas durante o período de acesso autorizado.
            </p>
          </SectionBlock>

          <SectionBlock title="Segurança da plataforma">
            <p>
              Você concorda em não tentar quebrar, desativar ou comprometer a segurança da plataforma, ou
              infringir suas funcionalidades, mediante a tentativa de uso de vírus, ataques ou qualquer método que
              prejudique os sistemas.
            </p>
          </SectionBlock>

          <SectionBlock title="Alterações na plataforma">
            <p>
              A Sentia se reserva o direito de alterar, atualizar ou interromper, temporariamente ou
              permanentemente, o funcionamento da plataforma, sem aviso prévio, para manutenção, melhorias ou ajustes técnicos.
            </p>
          </SectionBlock>

          <SectionBlock title="Responsabilidade pelo uso">
            <p>
              A Sentia não se responsabiliza por quaisquer consequências decorrentes do uso inadequado ou
              não autorizado da plataforma, incluindo prejuízos decorrentes do preenchimento incorreto
              ou de uso fora das condições aqui estabelecidas.
            </p>
          </SectionBlock>

          <SectionBlock title="Disposições finais">
            <p>
              Este documento pode ser atualizado a qualquer momento. Recomendamos que você revise periodicamente
              esta política. O uso continuado da plataforma implica na concordância com as condições atualizadas.
            </p>
          </SectionBlock>
        </article>
      </main>
    </div>
  )
}
