import Link from 'next/link'
import type { ReactNode } from 'react'
import { Avatar } from '@heroui/react'
import { ChevronRight } from 'lucide-react'
import { colors } from '@/app/colors'

function SolucoesTopoAzul() {
  return (
    <section
      className="flex w-full flex-col items-center justify-center px-6 py-14 text-center sm:py-20 md:py-24"
      style={{ backgroundColor: colors.blueLight }}
    >
      <div className="flex flex-col items-center">
        <Avatar className="h-16 w-16 border-2 border-white bg-white shadow-sm sm:h-[72px] sm:w-[72px]">
          <Avatar.Image src="/betaProfileMan2.png" alt="" />
          <Avatar.Fallback>S</Avatar.Fallback>
        </Avatar>
        <p className="mt-3 text-xl font-bold tracking-wide text-white sm:text-2xl">
          SENTIA<sup className="text-[0.55em] font-normal">®</sup>
        </p>
      </div>

      <h1 className="mt-8 max-w-4xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl md:text-6xl md:leading-[1.08]">
        <span className="text-white">Saúde Mental</span>{' '}
        <span style={{ color: colors.black }}>como</span>
        <br />
        <span style={{ color: colors.black }}>estratégia de negócio!</span>
      </h1>

      <p
        className="mt-6 max-w-2xl text-base leading-relaxed sm:text-lg md:text-xl"
        style={{ color: colors.black }}
      >
        Através da nossa <strong>IA de análises preditivas</strong> transformamos dados psicossociais em gestão
        inteligente, identificando riscos e reduzindo gastos da sua empresa.
      </p>
    </section>
  )
}

function CtaButton() {
  return (
    <Link
      href="/cadastro"
      className="mt-8 inline-flex w-fit items-center gap-1 rounded-full px-7 py-3.5 text-base font-bold text-white transition-opacity hover:opacity-90"
      style={{ backgroundColor: colors.black }}
    >
      Quero reduzir custos
      <ChevronRight className="h-5 w-5 shrink-0" strokeWidth={2.5} aria-hidden />
    </Link>
  )
}

function MockCustoGlobal() {
  return (
    <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-2xl border border-black/6 bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18)]">
      <div className="px-5 py-4" style={{ backgroundColor: colors.pinkLight }}>
        <p className="text-center text-lg font-bold" style={{ color: colors.black }}>
          Custo Global
        </p>
      </div>
      <div className="space-y-4 px-5 py-6">
        <div className="flex items-center justify-between text-sm">
          <span style={{ color: colors.grayText }}>Passivo estimado</span>
          <span className="font-semibold" style={{ color: colors.pinkText }}>
            R$ 842 mil
          </span>
        </div>
        <div className="h-px bg-black/5" />
        <div className="flex items-center justify-between text-sm">
          <span style={{ color: colors.grayText }}>Risco psicossocial</span>
          <span className="font-semibold" style={{ color: colors.pinkText }}>
            Alto
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span style={{ color: colors.grayText }}>Tendência 12 meses</span>
          <span className="font-semibold" style={{ color: colors.pinkText }}>
            +18%
          </span>
        </div>
      </div>
      <div className="px-5 pb-5">
        <button
          type="button"
          className="w-full rounded-xl py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: colors.blue }}
        >
          Ver plano de ação
        </button>
      </div>
    </div>
  )
}

function MockDadosTabela() {
  const rows = ['Pesquisa de clima', 'Absenteísmo', 'Atestados médicos', 'Turnover voluntário', 'Indicadores NR-1']
  return (
    <div className="relative mx-auto w-full max-w-[400px] overflow-hidden rounded-2xl border border-black/6 bg-white p-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18)]">
      <div
        className="absolute left-5 top-5 h-10 w-10 rounded-full border-4 border-white shadow-md"
        style={{ backgroundColor: colors.pink }}
        aria-hidden
      />
      <div className="mt-14 space-y-0">
        {rows.map((label) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 border-b border-black/6 py-3.5 text-sm last:border-b-0"
          >
            <span style={{ color: colors.grayText }}>{label}</span>
            <svg className="h-5 w-5 shrink-0 text-emerald-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path
                fillRule="evenodd"
                d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}

function MockQuestionarioNR1() {
  return (
    <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl border border-black/8 bg-white p-6 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18)]">
      <p className="text-center text-base font-bold" style={{ color: colors.black }}>
        Questionário NR-1
      </p>
      <p className="mt-2 text-center text-xs" style={{ color: colors.grayMuted }}>
        Avaliação de riscos psicossociais
      </p>
      <div className="mt-6 space-y-5">
        <div>
          <p className="text-xs font-medium" style={{ color: colors.grayText }}>
            Carga de trabalho percebida
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {['Baixa', 'Média', 'Alta'].map((opt) => (
              <label key={opt} className="flex cursor-default items-center gap-2 text-sm" style={{ color: colors.grayText }}>
                <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-black/20 bg-white" />
                {opt}
              </label>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-medium" style={{ color: colors.grayText }}>
            Apoio da liderança
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {['Sim', 'Parcial', 'Não'].map((opt) => (
              <label key={opt} className="flex cursor-default items-center gap-2 text-sm" style={{ color: colors.grayText }}>
                <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-black/20 bg-white" />
                {opt}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

type FeatureBlockProps = {
  bg: 'white' | 'gray'
  reverseOnDesktop?: boolean
  title: ReactNode
  description: string
  visual: ReactNode
}

function FeatureBlock({ bg, reverseOnDesktop, title, description, visual }: FeatureBlockProps) {
  const bgStyle = bg === 'white' ? colors.white : '#f3f4f6'

  return (
    <section className="w-full py-16 sm:py-20 md:py-24" style={{ backgroundColor: bgStyle }}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 sm:px-8 md:gap-14 lg:grid-cols-2 lg:gap-16">
        <div className={reverseOnDesktop ? 'lg:order-2' : undefined}>
          <h2 className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl md:text-[2.75rem] md:leading-tight" style={{ color: colors.black }}>
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed sm:text-xl" style={{ color: colors.grayText }}>
            {description}
          </p>
          <CtaButton />
        </div>
        <div className={reverseOnDesktop ? 'lg:order-1' : undefined}>{visual}</div>
      </div>
    </section>
  )
}

export default function SectionSolucoes() {
  return (
    <div className="relative z-10 min-w-0 w-full self-stretch">
      <div className="ml-[calc(50%-50vw)] w-screen max-w-[100vw]">
        <SolucoesTopoAzul />
        <FeatureBlock
          bg="white"
          title={
            <>
              Ferramenta <span style={{ color: colors.grayMuted }}>diagnóstica</span> que reduz custos trabalhistas
            </>
          }
          description="Mapeamos riscos psicossociais com clareza e sugerimos ações preventivas alinhadas à NR-1, para que sua empresa reduza passivos trabalhistas e proteja o resultado no DRE — antes que o problema chegue à justiça."
          visual={<MockCustoGlobal />}
        />
        <FeatureBlock
          bg="gray"
          reverseOnDesktop
          title={
            <>
              Dados reais <span style={{ color: colors.grayMuted }}>para que</span> você se antecipe aos problemas
            </>
          }
          description="Acesse relatórios inteligentes e profundos que cruzam pesquisas com colaboradores, absenteísmo, atestados e outros sinais — para enxergar tendências cedo e agir com base em evidências, não em achismos."
          visual={<MockDadosTabela />}
        />
        <FeatureBlock
          bg="white"
          title={
            <>
              Automatize a <span style={{ color: colors.grayMuted }}>conformidade</span> com a NR-1!
            </>
          }
          description="Gerencie riscos psicossociais com fluxos guiados, coleta estruturada de evidências e apoio de IA na organização das informações — reduzindo custos trabalhistas e fortalecendo a confiança entre empresa e equipe."
          visual={<MockQuestionarioNR1 />}
        />
      </div>
    </div>
  )
}
