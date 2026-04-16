'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { colors } from '@/app/colors'
import DesignPartnerSuccessModal from '@/app/components/design-partner/designPartnerSuccessModal'
import { maskCelularBR55 } from '@/utils/phoneMask'

const inputClass =
  'w-full rounded-lg border border-black bg-white px-3 py-2 text-sm text-black outline-none transition placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10'

const opcoesColaboradores = [
  { full: 'Até 50 colaboradores', short: 'Até 50' },
  { full: '51 a 100 colaboradores', short: '51 a 100' },
  { full: '101 a 150 colaboradores', short: '101 a 150' },
  { full: '151 a 200 colaboradores', short: '151 a 200' },
  { full: '201 a 300 colaboradores', short: '201 a 300' },
  { full: '301 a 500 colaboradores', short: '301 a 500' },
  { full: 'Acima de 501 colaboradores', short: '+ de 501' },
  { full: 'Outro', short: 'Outro' },
] as const

export default function DesignPartnerPage() {
  const router = useRouter()
  const [nome, setNome] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [email, setEmail] = useState('')
  const [celular, setCelular] = useState('')
  const [colaboradores, setColaboradores] = useState('Selecione')
  const [colaboradoresOutro, setColaboradoresOutro] = useState('')
  const [isColaboradoresOpen, setIsColaboradoresOpen] = useState(false)
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const colaboradoresDropdownRef = useRef<HTMLFieldSetElement | null>(null)
  const colaboradorSelecionado = opcoesColaboradores.find((opt) => opt.full === colaboradores)

  const isFormComplete = useMemo(() => {
    const emailOk = /\S+@\S+\.\S+/.test(email.trim())
    const celularDigits = celular.replace(/\D/g, '')
    const celularOk = celularDigits.length >= 13
    const colaboradoresOk =
      colaboradores !== 'Selecione' &&
      (colaboradores !== 'Outro' || colaboradoresOutro.trim().length > 0)
    return (
      nome.trim().length > 0 &&
      empresa.trim().length > 0 &&
      emailOk &&
      celularOk &&
      colaboradoresOk
    )
  }, [nome, empresa, email, celular, colaboradores, colaboradoresOutro])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isFormComplete) return
    if (colaboradores === 'Selecione') return
    if (colaboradores === 'Outro' && !colaboradoresOutro.trim()) return
    setSuccessModalOpen(true)
  }

  function handleSuccessClose() {
    setSuccessModalOpen(false)
    router.push('/')
  }

  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const prevHtml = html.style.overflow
    const prevBody = body.style.overflow
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtml
      body.style.overflow = prevBody
    }
  }, [])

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
    <>
      <div className="fixed inset-0 z-1 flex h-dvh max-h-dvh flex-col overflow-hidden bg-white">
        <header className="relative shrink-0 border-b border-neutral-200 bg-white flex justify-items-start">
          <div className="flex justify-center ml-14 sm:px-10 sm:py-4">
            <Link href="/" aria-label="Sentia — início">
              <Image
                src="/logoSentiaBlack.png"
                alt="Sentia"
                width={90}
                height={48}
                className="w-[90px] h-[32px] object-contain"
                priority
              />
            </Link>
          </div>
        </header>

        {!successModalOpen && (

          <div className="mx-auto grid min-h-0 w-full max-w-[1100px] flex-1 grid-cols-1 content-center gap-4 overflow-visible px-4 py-2 sm:gap-5 sm:px-8 sm:py-3 lg:grid-cols-[minmax(0,1fr)_minmax(280px,400px)] lg:items-center lg:gap-10">
            <div className="min-h-0 min-w-0 overflow-hidden lg:pr-2">
              <div className="mt-0">
                <Image
                  src="/betaProfileMan2.png"
                  alt=""
                  width={40}
                  height={40}
                  className="h-13 w-13 object-contain"
                />
              </div>

              <Image src="/logoSentiaGray.png" alt="SentiaLogo" width={150} height={48} className="w-[100px] mt-3" />

              <h1 className="flex flex-wrap items-center gap-2 text-[56px] font-extrabold leading-tight text-black">
                Design Partner
                <span className=" inline-flex rounded-[6px] bg-black px-3 py-2 text-[12px] font-semibold uppercase tracking-wide text-white">
                  Só 5 vagas 👋
                </span>
              </h1>

              <p className="mt-2 text-[20px] font-bold leading-snug text-black ">
                Seja nosso Design Partner e ganhe 40% de desconto <br /> no plano anual por 180 dias e acesso antecipado.
              </p>

              <p className="mt-4 max-w-xl text-[20px] leading-snug text-black ">
                Mas mais do que isso: você vai moldar a versão Beta <br /> ao lado do nosso time — feedback direto com o CEO <br />e
                CTO, sua voz vai estar no centro das decisões.<br />
                <strong>Não é só entrar cedo; <br />
                  É ajudar a construir.
                </strong>
              </p>

              <p className="mt-2 text-[20px] text-black">
                <strong>*Preencha seus dados </strong>para entendermos um pouco <br />mais o seu contexto atual. 👉
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative z-0 flex min-h-0 w-full flex-col gap-2.5 overflow-visible rounded-xl"
            >
              <div className="flex min-h-0 flex-col gap-1">
                <label htmlFor="dp-nome" className="text-[16px] font-medium text-neutral-700">
                  Nome
                </label>
                <input
                  id="dp-nome"
                  name="nome"
                  type="text"
                  autoComplete="name"
                  placeholder="Nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex min-h-0 flex-col gap-1">
                <label htmlFor="dp-empresa" className="text-[16px] font-medium text-neutral-700">
                  Empresa
                </label>
                <input
                  id="dp-empresa"
                  name="empresa"
                  type="text"
                  autoComplete="organization"
                  placeholder="Empresa"
                  value={empresa}
                  onChange={(e) => setEmpresa(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex min-h-0 flex-col gap-1">
                <label htmlFor="dp-email" className="text-[16px] font-medium text-neutral-700">
                  Email
                </label>
                <input
                  id="dp-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex min-h-0 flex-col gap-1">
                <label htmlFor="dp-celular" className="text-[16px] font-medium text-neutral-700 ">
                  Celular
                </label>
                <input
                  id="dp-celular"
                  name="celular"
                  type="text"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+55"
                  value={celular}
                  onChange={(e) => setCelular(maskCelularBR55(e.target.value))}
                  className={inputClass}
                  required
                />
              </div>

              <fieldset
                ref={colaboradoresDropdownRef}
                className="relative z-20 min-h-0 overflow-visible text-[16px] font-medium text-neutral-700"
              >
                <legend className="px-0.5"># de colaboradores</legend>
                {colaboradores === 'Outro' ? (
                  <input
                    id="dp-colaboradores-outro"
                    name="colaboradoresOutro"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    placeholder="Digite a quantidade"
                    value={colaboradoresOutro}
                    onChange={(e) => setColaboradoresOutro(e.target.value.replace(/\D/g, ''))}
                    className={`${inputClass} mt-1`}
                  />
                ) : (
                  <button
                    type="button"
                    id="dp-colaboradores-trigger"
                    onClick={() => setIsColaboradoresOpen((prev) => !prev)}
                    className={`${inputClass} mt-1 flex h-10 w-full items-center justify-between text-left`}
                    aria-haspopup="listbox"
                    aria-expanded={isColaboradoresOpen}
                    aria-controls="dp-colaboradores-listbox"
                  >
                    <span className="truncate text-neutral-600">
                      {colaboradorSelecionado?.short ?? colaboradores}
                    </span>
                    <span className="ml-2 shrink-0 text-xs text-neutral-500">{isColaboradoresOpen ? '▲' : '▼'}</span>
                  </button>
                )}

                {isColaboradoresOpen ? (
                  <div
                    id="dp-colaboradores-listbox"
                    role="listbox"
                    className="absolute bottom-full left-0 right-0 z-50 mb-1 max-h-[min(16rem,calc(100dvh-8rem))] overflow-y-auto rounded-lg border border-black bg-white p-2 shadow-lg"
                  >
                    {opcoesColaboradores.map((option) => (
                      <label
                        key={option.full}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm font-normal text-black hover:bg-black/5"
                      >
                        <input
                          type="radio"
                          name="dp-qtd-colaboradores"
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

              <button
                type="submit"
                className={`mt-1 w-full shrink-0 rounded-lg py-2.5 text-sm font-semibold transition sm:py-3 sm:text-base ${isFormComplete
                  ? 'text-white hover:brightness-95'
                  : 'text-neutral-800 hover:bg-neutral-200'
                  }`}
                style={{ backgroundColor: isFormComplete ? '#1DA1F2' : colors.grayLight }}
              >
                Quero esta oportunidade!
              </button>
            </form>
          </div>
        )}
      </div>

      {successModalOpen ? (
        <DesignPartnerSuccessModal onClose={handleSuccessClose} />
      ) : null}
    </>
  )
}
