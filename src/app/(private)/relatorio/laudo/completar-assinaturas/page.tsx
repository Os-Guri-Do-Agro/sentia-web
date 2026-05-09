'use client'

import { FormEvent, useState } from 'react'
import { Info, Pencil, ArrowRight } from 'lucide-react'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import { maskCpfBR } from '@/utils/cpfMask'

const TIPOS_DOCUMENTO = ['CREA', 'CRM'] as const

function FieldWithPencil({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled,
  className,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  disabled?: boolean
  className?: string
}) {
  return (
    <div className={className ?? 'min-w-0'}>
      <label
        htmlFor={id}
        className="mb-1 block cursor-pointer text-sm font-medium"
        style={{ color: colors.black }}
      >
        {label}
      </label>
      <div className="relative isolate">
        <input
          id={id}
          type={type}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full cursor-text rounded-lg border border-neutral-200 bg-white py-2.5 pl-3 pr-10 text-sm outline-none transition-shadow placeholder:text-neutral-400 focus:border-neutral-300 focus:ring-2 focus:ring-neutral-100 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500"
          style={{ color: colors.black }}
        />
        {!disabled && type !== 'date' && (
          <Pencil
            className="pointer-events-none absolute right-3 top-1/2 z-10 size-4 -translate-y-1/2 text-neutral-400"
            aria-hidden
          />
        )}
      </div>
    </div>
  )
}

export default function CompletarAssinaturasLaudoMockPage() {
  const [profNome, setProfNome] = useState('')
  const [profEspecialidade, setProfEspecialidade] = useState('')
  const [profTipoDoc, setProfTipoDoc] = useState('')
  const [profUfDoc, setProfUfDoc] = useState('')
  const [profNumeroDoc, setProfNumeroDoc] = useState('')
  const [profRqe, setProfRqe] = useState('')

  const [repNome, setRepNome] = useState('')
  const [repCargo, setRepCargo] = useState('')
  const [repCpf, setRepCpf] = useState('')

  const rqeDisabled = profTipoDoc === 'CREA'

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    toast.success('Informações salvas com sucesso')
  }

  return (
    <div
      className="min-h-full w-full overflow-auto px-4 py-8 sm:px-6 [color-scheme:light]"
      style={{ backgroundColor: colors.white }}
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-[min(100%,1360px)] space-y-10 px-[30px]">
        <section className="space-y-5">
          <h1 className="text-lg font-semibold" style={{ color: colors.black }}>
            Dados do profissional habilitado
          </h1>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.35fr)_minmax(0,0.75fr)_minmax(0,0.52fr)_minmax(0,1fr)_minmax(0,0.85fr)] xl:gap-x-3 xl:gap-y-4">
            <FieldWithPencil
              id="prof-nome"
              label="Nome"
              value={profNome}
              onChange={setProfNome}
              placeholder="Nome completo"
            />
            <FieldWithPencil
              id="prof-especialidade"
              label="Especialidade"
              value={profEspecialidade}
              onChange={setProfEspecialidade}
              placeholder="Especialidade"
            />
            <div className="min-w-0">
              <label
                htmlFor="prof-tipo-doc"
                className="mb-1 block cursor-pointer text-sm font-medium"
                style={{ color: colors.black }}
              >
                Tipo / Documento
              </label>
              <div className="relative isolate">
                <select
                  id="prof-tipo-doc"
                  value={profTipoDoc}
                  onChange={(e) => {
                    const v = e.target.value
                    setProfTipoDoc(v)
                    if (v === 'CREA') setProfRqe('')
                  }}
                  className="w-full cursor-pointer appearance-none rounded-lg border border-neutral-200 bg-white py-2.5 pl-3 pr-10 text-sm outline-none focus:border-neutral-300 focus:ring-2 focus:ring-neutral-100"
                  style={{ color: profTipoDoc ? colors.black : colors.grayMuted }}
                >
                  <option value="">Selecione</option>
                  {TIPOS_DOCUMENTO.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <Pencil
                  className="pointer-events-none absolute right-3 top-1/2 z-10 size-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden
                />
              </div>
            </div>
            <FieldWithPencil
              id="prof-uf-doc"
              label="UF / Documento"
              value={profUfDoc}
              onChange={setProfUfDoc}
              placeholder="UF"
            />
            <FieldWithPencil
              id="prof-numero-doc"
              label="Número / Documento"
              value={profNumeroDoc}
              onChange={setProfNumeroDoc}
              placeholder="000000"
            />
            <FieldWithPencil
              id="prof-rqe"
              label="RQE"
              value={profRqe}
              onChange={setProfRqe}
              placeholder="00000"
              disabled={rqeDisabled}
            />
          </div>

          <div
            className="flex gap-2.5 rounded-lg flex-col  bg-white text-[11px] leading-tight sm:gap-3  sm:text-xs"
            style={{ color: colors.grayText }}
          >
            <p className="font-medium flex gap-2 items-center text-neutral-800">
              <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
              Informações úteis</p>
            <div className="grid gap-2 max-w-[350px]">
              <p>
                <span className='font-bold'>Profissional habilitado:</span> O laudo técnico de riscos ocupacionais precisa ser assinado por um médico
                do trabalho (CRM) ou engenheiro de segurança do trabalho (CREA). Sem essa assinatura, o documento não tem validade legal.
              </p>
            </div>
          </div>
        </section>

        <hr className="border-neutral-200" />

        <section className="space-y-5">
          <h2 className="text-lg font-semibold" style={{ color: colors.black }}>
            Dados do representante legal da empresa
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:max-w-[1000px] xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.7fr)_minmax(0,1fr)] xl:gap-x-3">
            <FieldWithPencil
              id="rep-nome"
              label="Nome / Representante Legal"
              value={repNome}
              onChange={setRepNome}
              placeholder="Nome completo"
            />
            <FieldWithPencil
              id="rep-cargo"
              label="Cargo / Representante Legal"
              value={repCargo}
              onChange={setRepCargo}
              placeholder="Cargo"
            />
            <FieldWithPencil
              id="rep-cpf"
              label="CPF / Representante Legal"
              value={repCpf}
              onChange={(v) => setRepCpf(maskCpfBR(v))}
              placeholder="000.000.000-00"
            />
          </div>

          <div
            className="flex gap-2.5 rounded-lg flex-col bg-white text-[11px] leading-tight sm:gap-3 sm:text-xs"
            style={{ color: colors.grayText }}
          >
            <p className="font-medium flex gap-2 items-center text-neutral-800">
              <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
              Informações úteis</p>
            <div className="grid gap-2 max-w-[450px]">
              <p className="text-balance">
              <span className='font-bold'>Representante Legal:</span> O representante legal é a figura representativa da 
              empresa e que assume a responsabilidade pela veracidade das informações e pela implementação das medidas de segurança.
              </p>
            </div>
          </div>
        </section>

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: colors.blueButton }}
          >
            Salvar informações
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </form>
    </div>
  )
}
