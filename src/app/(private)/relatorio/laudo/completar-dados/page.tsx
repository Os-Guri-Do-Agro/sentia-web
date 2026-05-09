'use client'

import { FormEvent, useState } from 'react'
import { Info, Pencil, ArrowRight } from 'lucide-react'
import { toast } from '@heroui/react'
import { colors } from '@/app/colors'
import { maskCnpjBR } from '@/utils/cnpjMask'
import { maskCpfBR } from '@/utils/cpfMask'
import { maskCepBR } from '@/utils/cepMask'

const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'] as const

function FieldWithPencil({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  className,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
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
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full cursor-text rounded-lg border border-neutral-200 bg-white py-2.5 pl-3 pr-10 text-sm outline-none transition-shadow placeholder:text-neutral-400 focus:border-neutral-300 focus:ring-2 focus:ring-neutral-100"
          style={{ color: colors.black }}
        />
        {type !== 'date' && (
          <Pencil
            className="pointer-events-none absolute right-3 top-1/2 z-10 size-4 -translate-y-1/2 text-neutral-400"
            aria-hidden
          />
        )}
      </div>
    </div>
  )
}

export default function CompletarDadosLaudoMockPage() {
  const [cnpj, setCnpj] = useState('')
  const [razaoSocial, setRazaoSocial] = useState('')
  const [nomeFantasia, setNomeFantasia] = useState('')
  const [cep, setCep] = useState('')
  const [uf, setUf] = useState('')
  const [cnae, setCnae] = useState('')
  const [grauRisco, setGrauRisco] = useState('')
  const [totalColab, setTotalColab] = useState('')
  const [repNome, setRepNome] = useState('')
  const [repCargo, setRepCargo] = useState('')
  const [repCpf, setRepCpf] = useState('')

  const [respNome, setRespNome] = useState('')
  const [respEmail, setRespEmail] = useState('')
  const [abertura, setAbertura] = useState('')
  const [encerramento, setEncerramento] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    toast.success('Dados salvos com sucesso')
  }

  return (
    <div
      className="min-h-full w-full overflow-auto px-4 py-8 sm:px-6 [color-scheme:light]"
      style={{ backgroundColor: colors.white }}
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-[min(100%,1360px)] space-y-10 px-[30px]">
        <section className="space-y-5">
          <h1 className="text-lg font-semibold" style={{ color: colors.black }}>
            Dados da empresa
          </h1>

          {/*
            Linha 1 (ref. layout): CNPJ | Razão Social | Nome fantasia | CEP | UF | CNAE | Grau de Risco
            Em xl+: 7 colunas proporcionais; abaixo, empilha em grades menores.
          */}
          <div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:max-xl:grid-cols-4 xl:gap-x-3 xl:gap-y-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.5fr)_minmax(0,1.05fr)_minmax(0,0.88fr)_minmax(0,0.58fr)_minmax(0,1fr)_minmax(0,1fr)]"
          >
            <FieldWithPencil
              id="cnpj"
              label="CNPJ"
              value={cnpj}
              onChange={(v) => setCnpj(maskCnpjBR(v))}
              placeholder="00.000.000/0001-00"
            />
            <FieldWithPencil
              id="razao"
              label="Razão Social"
              value={razaoSocial}
              onChange={setRazaoSocial}
              placeholder="Razão social conforme contrato social"
            />
            <FieldWithPencil
              id="fantasia"
              label="Nome fantasia"
              value={nomeFantasia}
              onChange={setNomeFantasia}
              placeholder="Nome fantasia"
            />
            <FieldWithPencil
              id="cep"
              label="CEP"
              value={cep}
              onChange={(v) => setCep(maskCepBR(v))}
              placeholder="00000-000"
            />
            <div className="min-w-0">
              <label
                htmlFor="uf"
                className="mb-1 block cursor-pointer text-sm font-medium"
                style={{ color: colors.black }}
              >
                UF
              </label>
              <div className="relative isolate">
                <select
                  id="uf"
                  value={uf}
                  onChange={(e) => setUf(e.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-lg border border-neutral-200 bg-white py-2.5 pl-3 pr-10 text-sm outline-none focus:border-neutral-300 focus:ring-2 focus:ring-neutral-100"
                  style={{ color: uf ? colors.black : colors.grayMuted }}
                >
                  <option value="">Selecione a UF</option>
                  {UFS.map((u) => (
                    <option key={u} value={u}>
                      {u}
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
              id="cnae"
              label="CNAE principal"
              value={cnae}
              onChange={setCnae}
              placeholder="CNAE principal"
            />
            <FieldWithPencil
              id="grau"
              label="Grau de Risco"
              value={grauRisco}
              onChange={setGrauRisco}
              placeholder="Grau de Risco"
            />
          </div>

          {/*
            Linha 2: campo estreito (# colaboradores) + 3 campos do representante legal
          */}
          <div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-xl:grid-cols-4 xl:max-w-[900px] xl:gap-x-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1.15fr)_minmax(0,1.05fr)]"
          >
            <FieldWithPencil
              id="colab"
              label="# Total de Colaboradores"
              value={totalColab}
              onChange={setTotalColab}
              placeholder="00000"
            />
            <FieldWithPencil
              id="repNome"
              label="Nome / Representante Legal"
              value={repNome}
              onChange={setRepNome}
              placeholder="Nome completo"
            />
            <FieldWithPencil
              id="repCargo"
              label="Cargo / Representante Legal"
              value={repCargo}
              onChange={setRepCargo}
              placeholder="Cargo na empresa"
            />
            <FieldWithPencil
              id="repCpf"
              label="CPF / Representante Legal"
              value={repCpf}
              onChange={(v) => setRepCpf(maskCpfBR(v))}
              placeholder="000.000.000-00"
            />
          </div>

          <div
            className="flex gap-2 rounded-lg mt-2 text-xs leading-relaxed flex-col"
            style={{ color: colors.grayText }}
          >
            <p className="flex items-center gap-2">
              <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
              Informações úteis
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <p>
                <span className="font-semibold text-neutral-700">CNAE principal:</span> Obrigatório na abertura do CNPJ, é o código que identifica a atividade de maior faturamento ou foco central de uma empresa. Determina o enquadramento tributário, obrigações fiscais e sindicais.
              </p>
              <p>
                <span className="font-semibold text-neutral-700"># Colaboradores:</span>  Número total de colaboradores regularmente expostos ao ambiente e à organização do trabalho da empresa — independentemente do vínculo — CLT, PJ fixos e terceirizados permanentes.
              </p>
              <p>
                <span className="font-semibold text-neutral-700">Representante Legal:</span> O representante legal é a figura representativa da empresa e que assume a responsabilidade pela veracidade das informações e pela implementação das medidas de segurança.
              </p>
            </div>
          </div>
        </section>

        <hr className="border-neutral-200" />

        <section className="space-y-5">
          <h2 className="text-lg font-semibold" style={{ color: colors.black }}>
            Dados dos questionários
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-3 xl:max-w-[1000px] xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
            <FieldWithPencil
              id="respNome"
              label="Nome / Responsável interno"
              value={respNome}
              onChange={setRespNome}
              placeholder="Nome completo"
            />
            <FieldWithPencil
              id="respEmail"
              label="Email / Responsável interno"
              value={respEmail}
              onChange={setRespEmail}
              placeholder="Email corporativo"
              type="email"
            />
            <FieldWithPencil
              id="abertura"
              label="Abertura coleta"
              value={abertura}
              onChange={setAbertura}
              placeholder="DD/MM/AAAA"
              type="date"
            />
            <FieldWithPencil
              id="encerramento"
              label="Encerramento coleta"
              value={encerramento}
              onChange={setEncerramento}
              placeholder="DD/MM/AAAA"
              type="date"
            />
          </div>

          <div
            className="flex gap-3 rounded-lgp-4 text-xs max-w-[700px] leading-relaxed flex-col"
            style={{ color: colors.grayText }}
          >
            <p className="flex items-center gap-2">
              <Info className="mt-0.5 size-4 shrink-0 text-neutral-500" aria-hidden />
              Informações úteis
            </p>
            <p>
              <span className="font-semibold text-neutral-700">Responsável interno:</span> A NR-1 não exige uma formação específica para o
              elaborador do PGR, mas exige que quem assina tenha competência técnica para identificar perigos e avaliar riscos.
              Cargos mais comuns: 1) Engenheiro de Segurança do Trabalho, 2) Técnico de Segurança do Trabalho, 3) Consultoria Externa
              (foco em saúde e segurança do trabalho), 4) Psicólogo/Médico do Trabalho.
            </p>
          </div>
        </section>

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-8 py-3.5 bg-[#1DA1F2] text-sm font-bold uppercase tracking-wide text-white transition-colors hover:cursor-pointer"
          >
            Salvar informações
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </form>
    </div>
  )
}
