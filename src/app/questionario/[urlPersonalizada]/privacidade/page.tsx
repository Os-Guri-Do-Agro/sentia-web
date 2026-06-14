'use client'

import { colors } from '@/app/colors'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useMemo } from 'react'

const headerShell = 'mx-auto w-full px-6 sm:px-10 lg:px-16'
const contentShell = 'mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-16'

export default function PrivacidadeQuestionarioPage() {
  const params = useParams()
  const urlPersonalizada = useMemo(
    () =>
      decodeURIComponent(typeof params.urlPersonalizada === 'string' ? params.urlPersonalizada : ''),
    [params.urlPersonalizada],
  )

  const voltarHref = urlPersonalizada
    ? `/questionario/${encodeURIComponent(urlPersonalizada)}`
    : '/'

  return (
    <div className="min-h-dvh bg-white">
      <header className="sticky top-0 z-10 border-b border-neutral-200/80 bg-white">
        <div className={`grid h-14 grid-cols-[1fr_auto_1fr] items-center sm:h-16 ${headerShell}`}>
          <Link
            href={voltarHref}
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

      <main className={`py-4 sm:py-6 ${contentShell}`}>
        <article>
          <img
            className="mb-4 size-[46px]"
            src="/betaProfileMan2.png"
            alt=""
          />

          <p className="text-[18px] font-bold" style={{ color: colors.grayMuted }}>
            Informativo Sentia
          </p>

          <h1 className="mb-6 text-[36px] font-bold leading-tight tracking-tight text-black">
            Sua participação é anônima.
            <br />
            De verdade!
          </h1>

          <div className="space-y-4 text-[16px] leading-[1.35] text-black">
            <p>Olá!</p>

            <p className="mb-0">
              Você está prestes a responder a um{' '}
              <strong className="font-bold">questionário da Sentia</strong>, que avalia fatores do ambiente de
              trabalho como carga, ritmo, apoio e clima entre equipes.
            </p>
            <p>Mas antes disso, queremos esclarecer o ponto
              que mais gera dúvidas: a confidencialidade das suas respostas.</p>
            <p>
              <strong className="font-bold">Suas respostas são completamente anônimas!</strong>
            </p>

            <p>
              O questionário não registra nome, e-mail, matrícula, IP ou qualquer identificador que permita rastrear
              quem respondeu. A empresa recebe apenas as seleções das respostas de forma agregada — ou seja,
              estatísticas de grupo, nunca respostas individuais. Não existe, em nenhuma etapa, um caminho técnico
              para ligar uma resposta a uma pessoa.
            </p>

            <p>
              Também é importante dizer o que não é coletado nem repassado à empresa: nenhum dado pessoal sensível.
              Pela Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018, art. 5º, inciso II), são considerados
              sensíveis os dados sobre origem racial ou étnica, convicção religiosa, opinião política, filiação a
              sindicato, dados referentes à saúde ou à vida sexual e dados genéticos ou biométricos quando associados
              ao individuo. A Sentia coleta esses dados de modo puramente estatístico como recorte populacional não
              associado, assim mantendo a privacidade de cada colaborador.
            </p>

            <p>
              E como as respostas são anonimizadas desde a origem, a própria LGPD (art. 12) reconhece que dados
              anonimizados — aqueles que não podem ser revertidos para identificar alguém — e assim não são
              considerados dados pessoais.
            </p>

            <p>
              Um cuidado adicional que adotamos:{' '}
              <strong className="font-bold">os resultados são analisados por área</strong> (o que chamamos de Grupo
              Homogêneo de Exposição, ou GHE). Quando uma área tem 5 ou menos respondentes, seus dados são
              automaticamente agregados a outro grupo antes de qualquer análise para não expor. Esse é o critério de
              confidencialidade estatística estabelecido pelas diretrizes internacionais do COPSOQ III (a metodologia
              científica em que o nosso questionário se baseia): resultados só são apresentados para grupos com
              tamanho mínimo que impeça qualquer conclusão sobre indivíduos. Na prática, isso significa que mesmo em
              equipes pequenas ninguém pode ser identificado — nem por dedução.
            </p>

            <p className="font-bold">Por que isso tudo importa?</p>

            <p>
              Porque o questionário só cumpre seu papel se você responder com sinceridade. Os resultados servem para a
              empresa enxergar, com dados, onde o ambiente de trabalho pode melhorar — e isso só funciona com respostas
              verdadeiras. Quanto mais gente participa, mais fiel é o retrato e mais efetivas são as ações que vêm
              depois.
            </p>

            <p>
              Resumindo: ninguém saberá o que você respondeu, nenhum dado sensível seu é coletado, e a Sentia opera em
              total conformidade com a LGPD e com os padrões internacionais de confidencialidade do COPSOQ. Você pode
              (e deve) responder com tranquilidade — e com franqueza.
            </p>

            <div className="pt-2">
              <p className="mb-0">Obrigado pela sua participação!</p>
              <p className="mb-0">Equipe Sentia</p>
            </div>
          </div>
        </article>
      </main>
    </div>
  )
}
