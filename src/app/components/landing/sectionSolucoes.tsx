import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from '@heroui/react'
import { ChevronRight, Umbrella } from 'lucide-react'
import { colors } from '@/app/colors'
import Image from 'next/image'
import { IconeColaboradores, IconeImpactoPotencial, IconeScore, IconeTurnover, IconeUmbrella, IconInstagram, IconLinkedIn } from '@/icons/icons'
import { maskCelularBR55 } from '@/utils/phoneMask'

function SolucoesTopoAzul() {
  return (
    <section
      className="flex w-full flex-col items-center justify-center px-5 py-12 text-center sm:px-6 sm:py-16 md:py-20 2xl:px-6 2xl:py-24"
      style={{ backgroundColor: colors.blueLight }}
    >
      <div className="flex flex-col items-center">
        <Avatar className="h-14 w-14 border-2 border-white bg-white sm:h-16 sm:w-16 2xl:h-[72px] 2xl:w-[72px]">
          <Avatar.Image src="/betaProfileMan2.png" alt="" />
          <Avatar.Fallback>Loading...</Avatar.Fallback>
        </Avatar>
        <Image src="/logoSentiaWhite.png" alt="Sentia" width={90} height={48} className='mt-2' />
      </div>

      <h1 className="mt-6 max-w-3xl text-[44px] font-bold leading-[1.1] tracking-tight sm:text-[50px] 2xl:mt-8 2xl:max-w-4xl 2xl:text-[56px] 2xl:leading-[1.12]">
        <span className="text-white">Saúde Mental</span>{' '}
        <span style={{ color: colors.black }}>como</span>
        <br />
        <span style={{ color: colors.black }}>estratégia de negócio!</span>
      </h1>

      <p
        className="mt-4 max-w-2xl text-[22px] leading-[1.16] sm:text-[24px] 2xl:mt-6 2xl:max-w-3xl 2xl:text-[28px] 2xl:leading-[1.1]"
        style={{ color: colors.black }}
      >
        Através da nossa <strong>IA de análises preditivas</strong> transformamos dados psicossociais em gestão
        inteligente, identificando riscos e reduzindo gastos da sua empresa.
      </p>
    </section>
  )
}

function CtaButton() {
  const handleScrollToContato = () => {
    document.getElementById('solucoes-contato-final')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  return (
    <button
      type="button"
      onClick={handleScrollToContato}
      className="mt-6 inline-flex w-fit items-center gap-1 rounded-[8px] px-6 py-3 text-[15px] font-bold text-white transition-opacity hover:opacity-90 2xl:mt-8 2xl:px-7 2xl:py-3.5 2xl:text-base"
      style={{ backgroundColor: colors.black }}
    >
      Quero reduzir custos
      <ChevronRight className="h-5 w-5 shrink-0" strokeWidth={2.5} aria-hidden />
    </button>
  )
}

function MockCustoGlobal() {
  return (
    <div
      className="mx-auto w-full max-w-[310px] overflow-hidden rounded-2xl border border-pink-100 p-4 2xl:max-w-[330px] 2xl:p-4"
      style={{ backgroundColor: '#FFEAF2' }}
    >
      <p className="text-sm" style={{ color: colors.black }}>
        Centro de custo:
      </p>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <p className="text-[30px] font-extrabold leading-none tracking-tight 2xl:text-[34px]" style={{ color: colors.black }}>
          Centro Cirúrgico
        </p>
        <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: colors.pink }} aria-hidden />
      </div>

      <div className="mt-3.5 space-y-2">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15 bg-white text-[10px]">
            <IconeColaboradores className="h-3.5 w-3.5" />
          </span>
          <p className="text-[13px] font-medium leading-none 2xl:text-[14px]" style={{ color: colors.black }}>
            31 Colaboradores
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15 bg-white text-[10px]">
            <IconeScore className="h-3.5 w-3.5" />
          </span>
          <p className="text-[13px] font-medium leading-none 2xl:text-[14px]" style={{ color: colors.black }}>
            Score Time <span style={{ color: colors.pink }}>3,38</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15 bg-white text-[10px]">
            <IconeTurnover className="h-3.5 w-3.5" />
          </span>
          <p className="text-[13px] font-medium leading-none 2xl:text-[14px]" style={{ color: colors.black }}>
            Turnover Q1 <span style={{ color: colors.pink }}>46,1%</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15 bg-white text-[10px]">
            <IconeImpactoPotencial className="h-3.5 w-3.5" />
          </span>
          <p className="text-[13px] font-medium leading-none 2xl:text-[14px]" style={{ color: colors.black }}>
            Impacto potencial <span style={{ color: colors.pink }}>-R$89.557</span>
          </p>
        </div>
      </div>

      <div className="mt-3.5 rounded-2xl bg-white p-3 shadow-[0_6px_18px_rgba(0,0,0,0.08)] 2xl:mt-4 2xl:p-3.5">
        <div className="flex items-start gap-2 flex-col">
          <Avatar className="h-8 w-8 border border-black/10 bg-pink-50">
            <Avatar.Image src="/betaProfileMan2.png" alt="" />
            <Avatar.Fallback>S</Avatar.Fallback>
          </Avatar>
          <p className="text-[15px] font-extrabold leading-none 2xl:text-[16px]" style={{ color: colors.pink }}>
            Setor Crítico
            <span aria-hidden>👋</span>
            <span aria-hidden>🚨</span>
          </p>

        </div>

        <p className="mt-2 text-[14px] font-medium leading-[1.2] text-black 2xl:text-[15px]">
          O Score do centro de custo "<strong>Centro Cirúrgico</strong>" tem um Score de Risco de
          3,38 o que é <span className="font-extrabold">Grave</span>.
          <br />
          Necessita de atenção imediata!
        </p>

        <button
          type="button"
          className="mt-3 w-full rounded-[5px] py-2 text-[10px] font-bold tracking-wide text-white 2xl:mt-3.5 2xl:py-2.5"
          style={{ backgroundColor: colors.blue }}
        >
          TOMAR AÇÃO
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 2xl:mt-3.5 2xl:gap-3">
        <div
          className="rounded-[8px] px-3 py-2.5 text-center text-[11px] font-extrabold tracking-wide"
          style={{ backgroundColor: '#FFE8BF', color: '#FF5B00' }}
        >
          RISCO GRAVE
        </div>
        <div className="rounded-[8px] bg-white px-3 py-2.5 text-center text-[11px] font-extrabold tracking-wide text-blue-600">
          VER RESUMO
        </div>
      </div>
    </div>
  )
}

function MockDadosTabela() {
  const rows: { label: string; checks: [boolean, boolean, boolean, boolean] }[] = [
    { label: 'Quero fazer pesquisas com colaboradores', checks: [true, true, true, true] },
    { label: 'Quero adequar a minha empresa à NR1', checks: [true, true, true, false] },
    { label: 'Quero incluir dados de Turnover e produtividade', checks: [true, false, false, false] },
    { label: 'Quero incluir dados de faltas e atestados', checks: [true, false, false, false] },
    { label: 'Quero ver onde impacta no meu DRE', checks: [true, false, false, false] },
  ]

  return (
    <div className="mx-auto w-full max-w-[min(100%,680px)] overflow-hidden rounded-[5px] border border-black/8 bg-white px-4 py-3.5 shadow-[0_18px_44px_-14px_rgba(0,0,0,0.14)] sm:px-6 sm:py-5 2xl:max-w-[min(100%,720px)] 2xl:sm:px-8 2xl:sm:py-6">
      <div className="grid grid-cols-[minmax(0,3.35fr)_repeat(4,minmax(0,0.92fr))] items-end gap-x-2 border-b border-black/10 pb-4 sm:gap-x-3 lg:grid-cols-[minmax(0,8fr)_repeat(4,minmax(0,0.92fr))] xl:grid-cols-[minmax(0,6.55fr)_repeat(4,minmax(0,0.92fr))] 2xl:grid-cols-[minmax(0,3.35fr)_repeat(4,minmax(0,0.62fr))]">
        <p
          className="text-left text-[13px] font-normal leading-snug"
          style={{ color: colors.grayMuted }}
        >
          Exemplos de use cases:
        </p>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex justify-center">
            {i === 0 ? (
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-bold uppercase leading-tight text-white sm:h-[40px] sm:w-[40px] sm:text-[9px]"
                style={{ backgroundColor: colors.pink }}
              >
                Sentia
              </div>
            ) : (
              <div className="h-10 w-10 shrink-0 rounded-full bg-[#E0E0E0] sm:h-[40px] sm:w-[40px]" aria-hidden />
            )}
          </div>
        ))}
      </div>

      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-[minmax(0,3.35fr)_repeat(4,minmax(0,0.92fr))] gap-x-2 border-b border-black/10 last:border-b-0 sm:gap-x-3 lg:grid-cols-[minmax(0,8fr)_repeat(4,minmax(0,0.92fr))] xl:grid-cols-[minmax(0,6.55fr)_repeat(4,minmax(0,0.92fr))] 2xl:grid-cols-[minmax(0,3.35fr)_repeat(4,minmax(0,0.62fr))]"
        >
          <p
            className="py-2.5 pr-2 text-left text-[11px] font-bold leading-snug sm:py-4 sm:text-sm sm:leading-snug lg:py-2"
            style={{ color: colors.black }}
          >
            {row.label}
          </p>
          {row.checks.map((has, ci) => (
            <div key={ci} className="flex items-center justify-center py-2.5 sm:py-4">
              {has ? (
                <svg className="h-4 w-4 shrink-0 text-black" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function MockQuestionarioNR1() {
  const faixasSalariais = [
    'Até R$3 mil',
    'Entre R$3 mil a R$5 mil',
    'Entre R$5 mil a R$7 mil',
    'Entre R$7 mil a R$10 mil',
    'Mais de R$10 mil',
  ]
  const tiposContrato = ['CLT', 'PJ']

  return (
    <div className="mx-auto w-full max-w-[95%] overflow-hidden rounded-[13px] border border-[#CCCCCC] bg-white p-4 sm:p-4.5 md:p-5.5 2xl:max-w-full 2xl:p-5.5 2xl:sm:p-6.5 2xl:md:p-7.5">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5 2xl:gap-6">
        <h3 className="text-[21px] font-bold leading-tight sm:text-[22px] 2xl:text-[23px]" style={{ color: colors.black }}>
          Questionário NR-1
        </h3>
        <div className="flex items-center gap-2.5 sm:shrink-0">
          <Avatar className="h-10 w-10 border border-black/10 bg-white sm:h-11 sm:w-11 2xl:h-12 2xl:w-12">
            <Avatar.Image src="/betaProfileMan2.png" alt="" />
            <Avatar.Fallback>JL</Avatar.Fallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-[13px] font-bold leading-tight sm:text-sm 2xl:text-base" style={{ color: colors.black }}>
              Joel Lopes
            </p>
            <p className="mt-0.5 truncate text-[11px] sm:text-xs 2xl:text-sm" style={{ color: colors.grayMuted }}>
              joellopes@company.com
            </p>
          </div>
        </div>
      </div>

      <div className=" h-px w-full bg-black/10 my-2" aria-hidden />

      <div className="mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between 2xl:mb-7">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 2xl:h-10 2xl:w-10"
            style={{ backgroundColor: colors.pinkLight }}
            aria-hidden
          >
            <IconeUmbrella className="h-4 w-4 " />
          </span>
          <span className="text-[15px] font-bold sm:text-[16px] 2xl:text-[17px]" style={{ color: colors.black }}>
            Situação contratual
          </span>
        </div>
        <p className="text-[11px] font-medium sm:text-right 2xl:text-[12px]" style={{ color: colors.black }}>
          introdução 2 de 2
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-7 lg:grid-cols-2 lg:gap-10 xl:gap-12 2xl:gap-16">
        <div className="min-w-0">
          <p className="text-[13px] font-bold leading-snug sm:text-[14px] 2xl:text-[15px]" style={{ color: colors.black }}>
            Qual a sua faixa salarial bruta? (não incluindo benefícios)
          </p>
          <div className="mt-3.5 flex flex-col gap-2">
            {faixasSalariais.map((opt) => (
              <label key={opt} className="flex cursor-default items-start gap-3">
                <span
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-black/25 bg-white"
                  aria-hidden
                />
                <span className="text-[13px] leading-snug 2xl:text-sm" style={{ color: colors.black }}>
                  {opt}
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-bold leading-snug sm:text-[14px] 2xl:text-[15px]" style={{ color: colors.black }}>
            Qual o seu tipo de contrato?
          </p>
          <div className="mt-3.5 flex flex-col gap-2">
            {tiposContrato.map((opt) => (
              <label key={opt} className="flex cursor-default items-start gap-3">
                <span
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-black/25 bg-white"
                  aria-hidden
                />
                <span className="text-[13px] leading-snug 2xl:text-sm" style={{ color: colors.black }}>
                  {opt}
                </span>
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
  description: ReactNode
  visual: ReactNode
}

function FeatureBlock({ bg, reverseOnDesktop, title, description, visual }: FeatureBlockProps) {
  const bgStyle = bg === 'white' ? colors.white : colors.grayBackground

  return (
    <section className="w-full py-12 sm:py-16 md:py-20 2xl:py-24" style={{ backgroundColor: bgStyle }}>
      <div className={`mx-auto grid w-full ${reverseOnDesktop ? 'max-w-[95vw]' : 'max-w-6xl 2xl:max-w-7xl'} grid-cols-1 items-center gap-9 px-5 sm:px-7 md:gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-20 2xl:gap-24 2xl:px-8`}>
        <div className={`min-w-0 w-full ${reverseOnDesktop ? 'lg:order-2 lg:pl-6 xl:pl-8 2xl:pl-10' : ''}`}>
          <h2 className="text-[2rem] font-bold leading-[1.08] tracking-tight sm:text-[2.25rem] md:text-[2.45rem] md:leading-[1.06] 2xl:text-[2.65rem]" style={{ color: colors.black }}>
            {title}
          </h2>
          <div className="mt-3 max-w-lg text-[19px] font-normal leading-snug sm:text-[22px] 2xl:mt-4 2xl:max-w-xl 2xl:text-[26px]" style={{ color: colors.black }}>
            {description}
          </div>
          <CtaButton />
        </div>
        <div className={`min-w-0 w-full ${reverseOnDesktop ? 'lg:order-1' : ''}`}>{visual}</div>
      </div>
    </section>
  )
}

function SecaoContatoFinal() {
  const opcoesColaboradores = [
    { full: 'Até 50 colaboradores', short: 'Até 50' },
    { full: '51 a 100 colaboradores', short: '51 a 100' },
    { full: '101 a 150 colaboradores', short: '101 a 150' },
    { full: '151 a 200 colaboradores', short: '151 a 200' },
    { full: '201 a 300 colaboradores', short: '201 a 300' },
    { full: '301 a 500 colaboradores', short: '301 a 500' },
    { full: 'Acima de 501 colaboradores', short: '+ de 501' },
    { full: 'Outro', short: 'Outro' },
  ]
  const [colaboradores, setColaboradores] = useState('Selecione')
  const [colaboradoresOutro, setColaboradoresOutro] = useState('')
  const [celular, setCelular] = useState('')
  const [isColaboradoresOpen, setIsColaboradoresOpen] = useState(false)
  const colaboradorSelecionado = opcoesColaboradores.find((opt) => opt.full === colaboradores)
  const colaboradoresDropdownRef = useRef<HTMLFieldSetElement | null>(null)

  useEffect(() => {
    if (!isColaboradoresOpen) return

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (!colaboradoresDropdownRef.current?.contains(target)) {
        setIsColaboradoresOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [isColaboradoresOpen])

  return (
    <section id="solucoes-contato-final" className="w-full bg-[#222222] px-5 py-12 text-white sm:px-7 md:py-16 2xl:px-8 2xl:py-20">
      <div className="mx-auto w-full max-w-5xl 2xl:max-w-6xl">
        <h3 className="text-center text-[36px] font-extrabold leading-tight sm:text-[40px] 2xl:text-[44px]">Quer evitar Custos Trabalhistas?</h3>
        <p className="mt-2 text-center text-[20px] sm:text-[22px] 2xl:text-[24px]" style={{ color: '#D1D5DB' }}>
          Conte-nos um pouco mais sobre você e entramos em contato em até 1 dia útil 🤍
        </p>

        <form className="mt-6 2xl:mt-8">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
            <label className="text-xs font-semibold">
              Nome
              <input
                type="text"
                placeholder="Nome"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              Empresa
              <input
                type="text"
                placeholder="Empresa"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              Email
              <input
                type="email"
                placeholder="Email"
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <label className="text-xs font-semibold">
              Celular
              <input
                type="text"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+55 (11) 99999-9999"
                value={celular}
                onChange={(event) => setCelular(maskCelularBR55(event.target.value))}
                className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
              />
            </label>
            <fieldset ref={colaboradoresDropdownRef} className="relative text-xs font-semibold">
              <legend># de colaboradores</legend>
              {colaboradores === 'Outro' ? (
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  placeholder="Digite a quantidade"
                  value={colaboradoresOutro}
                  onChange={(event) => setColaboradoresOutro(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-10 w-full rounded-md border border-white/15 bg-white px-3 text-sm text-black outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsColaboradoresOpen((prev) => !prev)}
                  className="mt-1.5 flex h-10 w-full items-center justify-between rounded-md border border-white/15 bg-white px-3 text-left text-sm text-black outline-none"
                  aria-haspopup="listbox"
                  aria-expanded={isColaboradoresOpen}
                >
                  <span className="truncate">
                    {colaboradorSelecionado?.short ?? colaboradores}
                  </span>
                  <span className="ml-2 text-xs text-black/60">{isColaboradoresOpen ? '▲' : '▼'}</span>
                </button>
              )}

              {isColaboradoresOpen ? (
                <div className="absolute left-0 right-0 top-[calc(100%+0.45rem)] z-30 max-h-60 overflow-y-auto rounded-xl border border-white/15 bg-white p-2 shadow-[0_20px_40px_rgba(0,0,0,0.28)]">
                  {opcoesColaboradores.map((option) => (
                    <label key={option.full} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-black font-normal hover:bg-black/5">
                      <input
                        type="radio"
                        name="qtd-colaboradores"
                        value={option.full}
                        checked={colaboradores === option.full}
                        onChange={() => {
                          setColaboradores(option.full)
                          setIsColaboradoresOpen(false)
                        }}
                        className="h-4 w-4 accent-blue-600"
                      />
                      <span>{option.full}</span>
                    </label>
                  ))}
                </div>
              ) : null}

            </fieldset>
          </div>

          <button
            type="button"
            className="mt-4 h-11 w-full rounded-[8px] text-[18px] font-bold text-black transition-opacity hover:opacity-90"
            style={{ backgroundColor: colors.blueLight }}
          >
            Enviar :)
          </button>
        </form>

        <div className="mt-6 flex justify-center gap-4 2xl:mt-8">
          <a
            href="https://www.instagram.com/sentia.health/"
            target="_blank"
            rel="noreferrer"
            className="text-white"
            aria-label="Instagram"
          >
            <IconInstagram className="h-[34px] w-[34px] 2xl:h-[40px] 2xl:w-[40px]" />
          </a>
          <a
            href="https://www.linkedin.com/company/wearesentia"
            target="_blank"
            rel="noreferrer"
            className="text-white"
            aria-label="LinkedIn"
          >
            <IconLinkedIn className="h-[34px] w-[34px] 2xl:h-[40px] 2xl:w-[40px]" />
          </a>
        </div>

        <p className="mt-6 text-center text-sm" style={{ color: '#E5E7EB' }}>
          Copyright ©{new Date().getFullYear()} Sentia | CNPJ 62.883.126/0001-09
        </p>
        <p className="mt-1 text-center text-[14px] 2xl:text-[16px]" style={{ color: '#9CA3AF' }}>
          Feito com muito carinho pelo time da Sentia no <img src="/brasil.svg" alt="Brazil" className="h-[16px] w-[16px] inline-block" />
        </p>
        <p className="mt-2 text-center text-[14px] 2xl:text-[16px]" style={{ color: '#9CA3AF' }}>
          Dúvidas ou feedbacks? Mande um 👋 para ola@wearesentia.com.br
        </p>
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
              <Image src="/betaProfileMan2.png" alt="Sentia" width={55} height={55} />
              <div className="text-[40px] mt-2.5 sm:text-[44px] 2xl:text-[48px]">Ferramenta <span style={{ color: colors.grayMuted }}>diagnóstica</span> que reduz custos trabalhistas</div>
            </>
          }
          description={
            <>
              A Sentia funciona como um mapa de calor  que <strong>identifica e detalha as áreas de maior risco
              </strong> na empresa e sugere ações preventivas e de  <strong>mitigação desses custos no DRE
                do seu  negócio.</strong>
            </>
          }
          visual={<MockCustoGlobal />}
        />
        <FeatureBlock
          bg="gray"
          reverseOnDesktop
          title={
            <>
              <span style={{ color: colors.white }}>Dados reais </span>
              <span style={{ color: colors.black }}>para que <br /> você se antecipe aos <br /> problemas</span>
            </>
          }
          description={
            <div className="leading-[1.14] 2xl:leading-[1.1]">
              Acesse relatórios inteligentes e em profundidade que incluem
              <strong>pesquisas com colaboradores, faltas e atestados, turnover  e produtividade</strong> para uma
              análise preditiva completa!
            </div>
          }
          visual={
            <div className="lg:translate-x-8 xl:translate-x-12 2xl:translate-x-16">
              <MockDadosTabela />
            </div>
          }
        />
        <FeatureBlock
          bg="white"
          title={
            <div className="text-[42px] sm:text-[42px] 2xl:text-[56px]">
              <div style={{ color: colors.grayBackground }}>Automatize a <br /> conformidade</div>com a NR-1!
            </div>
          }
          description={
            <div className="text-[21px] sm:text-[21px] 2xl:text-[28px]">
              Gerencie riscos psicossociais, evite Custos Trabalhistas e acelere a construção de confiança com <strong>nossa IA para coleta de evidências e monitoramento contínuo.</strong>
            </div>
          }
          visual={<MockQuestionarioNR1 />}
        />
        <SecaoContatoFinal />
      </div>
    </div>
  )
}
