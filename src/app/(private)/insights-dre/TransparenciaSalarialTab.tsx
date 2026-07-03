'use client'

import { useMemo, useState, type ReactNode } from 'react'
import AppCheckbox from '@/app/components/ui/appCheckbox'
import { colors } from '@/app/colors'
import { DRE_CORES, type InsightsDreAbaId } from './constants'
import MenuInsightsDre from './MenuInsightsDre'

const PORTAL_EMPREGA_BRASIL = 'https://servicos.mte.gov.br/empregador/#/login'

const BORDA_CARD = '#D9D9D9'
const COR_INATIVA = '#D9D9D9'
const HEADER_TABELA = '#F5F5F5'
const BORDA_TABELA = '#E8E8E8'

const CLASSE_HEADER_CELULA = 'px-3 py-2.5 text-left text-[10px] font-bold uppercase tracking-wide text-[#666666]'
const CLASSE_HEADER_GAP = `${CLASSE_HEADER_CELULA} whitespace-nowrap`
const CLASSE_CELULA = 'px-3 py-3 align-middle'
const CLASSE_CELULA_GAP = `${CLASSE_CELULA} whitespace-nowrap text-[#666666]`

const FAIXAS_CARGO = [
  { id: 'diretoria', label: 'Diretoria' },
  { id: 'gestao', label: 'Gestão' },
  { id: 'analista', label: 'Analista' },
  { id: 'operacional', label: 'Operacional' },
] as const

type FaixaCargoId = (typeof FAIXAS_CARGO)[number]['id']

type FaixaCargoDados = {
  salarioHomens: number | null
  salarioMulheres: number | null
  numHomens: number | null
  numMulheres: number | null
}

type EtapasRelatorio = {
  questionarioPreenchido: boolean
  pdfBaixado: boolean
  relatorioPublicado: boolean
}

type EstadoEtapa = 'ativa' | 'concluida' | 'inativa'

function obterEstadoEtapa(numero: number, etapas: EtapasRelatorio): EstadoEtapa {
  if (numero === 1) {
    if (etapas.questionarioPreenchido) return 'concluida'
    return 'ativa'
  }
  if (numero === 2) {
    if (etapas.pdfBaixado) return 'concluida'
    if (etapas.questionarioPreenchido) return 'ativa'
    return 'inativa'
  }
  if (numero === 3) {
    if (etapas.relatorioPublicado) return 'concluida'
    if (etapas.pdfBaixado) return 'ativa'
    return 'inativa'
  }
  return 'inativa'
}

function criarFaixasVazias(): Record<FaixaCargoId, FaixaCargoDados> {
  return {
    diretoria: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    gestao: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    analista: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
    operacional: { salarioHomens: null, salarioMulheres: null, numHomens: null, numMulheres: null },
  }
}

function parseNumero(valor: string): number | null {
  const limpo = valor.replace(/\./g, '').replace(',', '.').trim()
  if (!limpo) return null
  const num = Number(limpo)
  return Number.isFinite(num) ? num : null
}

function calcularGapPercentual(referencia: number | null, comparado: number | null): number | null {
  if (referencia == null || comparado == null || referencia <= 0) return null
  return ((referencia - comparado) / referencia) * 100
}

function formatarGap(valor: number | null): string {
  if (valor == null) return '0.0%'
  return `${valor.toFixed(1)}%`
}

function formatarGapCard(valor: number | null): string {
  if (valor == null) return '%'
  return `${Math.abs(valor).toFixed(1)}%`
}

function calcularGapGeneroPonderado(faixas: Record<FaixaCargoId, FaixaCargoDados>): number | null {
  let somaSalarioHomens = 0
  let somaSalarioMulheres = 0
  let totalHomens = 0
  let totalMulheres = 0

  for (const faixa of Object.values(faixas)) {
    if (faixa.salarioHomens != null && faixa.numHomens != null && faixa.numHomens > 0) {
      somaSalarioHomens += faixa.salarioHomens * faixa.numHomens
      totalHomens += faixa.numHomens
    }
    if (faixa.salarioMulheres != null && faixa.numMulheres != null && faixa.numMulheres > 0) {
      somaSalarioMulheres += faixa.salarioMulheres * faixa.numMulheres
      totalMulheres += faixa.numMulheres
    }
  }

  if (totalHomens === 0 || totalMulheres === 0) return null
  const mediaHomens = somaSalarioHomens / totalHomens
  const mediaMulheres = somaSalarioMulheres / totalMulheres
  if (mediaHomens <= 0) return null
  return ((mediaHomens - mediaMulheres) / mediaHomens) * 100
}

function calcularMulheresLideranca(faixas: Record<FaixaCargoId, FaixaCargoDados>): number | null {
  const gestao = faixas.gestao
  const diretoria = faixas.diretoria
  const mulheres = (gestao.numMulheres ?? 0) + (diretoria.numMulheres ?? 0)
  const homens = (gestao.numHomens ?? 0) + (diretoria.numHomens ?? 0)
  const total = mulheres + homens
  if (total === 0) return null
  return (mulheres / total) * 100
}

function obterCicloRelatorio(): { rotulo: string; periodoHistorico: string } {
  const hoje = new Date()
  const mes = hoje.getMonth() + 1
  const ano = hoje.getFullYear()

  if (mes >= 7) {
    return { rotulo: `2º SEMESTRE ${ano}`, periodoHistorico: `Set ${ano}` }
  }
  return { rotulo: `1º SEMESTRE ${ano}`, periodoHistorico: `Mar ${ano}` }
}

function mensagemEtapaPendente(etapas: EtapasRelatorio): string {
  if (!etapas.questionarioPreenchido) {
    return 'ETAPA 1 PENDENTE — PREENCHA O QUESTIONÁRIO NO PORTAL EMPREGA BRASIL ATÉ 31 DE AGOSTO.'
  }
  if (!etapas.pdfBaixado) {
    return 'ETAPA 2 PENDENTE — BAIXE O PDF GERADO PELO MTE NO PORTAL EMPREGA BRASIL.'
  }
  if (!etapas.relatorioPublicado) {
    return 'ETAPA 3 PENDENTE — PUBLIQUE O RELATÓRIO NOS CANAIS DA EMPRESA ATÉ 30 DE SETEMBRO.'
  }
  return 'TODAS AS ETAPAS CONCLUÍDAS — RELATÓRIO SEMESTRAL EM CONFORMIDADE.'
}

function InputCelula({
  placeholder,
  value,
  onChange,
  ariaLabel,
}: {
  placeholder: string
  value: string
  onChange: (valor: string) => void
  ariaLabel: string
}) {
  return (
    <input
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="w-full rounded-md border bg-white px-2.5 py-2 text-sm text-black placeholder:text-[#BBBBBB] focus:border-[#BBBBBB] focus:outline-none"
      style={{ borderColor: BORDA_CARD }}
    />
  )
}

function CardMetrica({
  titulo,
  valor,
  descricao,
  rodape,
}: {
  titulo: string
  valor: string
  descricao: string
  rodape: string
}) {
  const preenchido = valor !== '%'

  return (
    <div
      className="flex flex-1 flex-col rounded-lg border p-4 shadow-sm"
      style={{
        backgroundColor: preenchido ? '#DDF1FD' : colors.white,
        borderColor: preenchido ? '#DDF1FD' : BORDA_CARD,
      }}
    >
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">{titulo}</p>
      <p
        className="mt-2 text-[2.75rem] font-bold leading-none"
        style={{ color: preenchido ? colors.black : '#EDEDED' }}
      >
        {valor}
      </p>
      <p className="mt-2 text-sm text-slate-700">{descricao}</p>
      <span
        className="mt-4 inline-flex w-fit rounded-[4px] px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide"
        style={{
          backgroundColor: preenchido ? colors.blueButton : '#EDEDED',
          color: preenchido ? colors.white : colors.black,
        }}
      >
        {rodape}
      </span>
    </div>
  )
}

function BotaoGhost({
  children,
  href,
  disabled,
  ativo,
  onClick,
}: {
  children: string
  href?: string
  disabled?: boolean
  ativo?: boolean
  onClick?: () => void
}) {
  const cor = disabled || !ativo ? COR_INATIVA : colors.blueButton
  const className =
    'inline-flex items-center justify-center rounded-md border bg-transparent px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-opacity disabled:cursor-not-allowed'

  if (href && !disabled && ativo) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        style={{ borderColor: cor, color: cor }}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled={disabled || !ativo}
      onClick={onClick}
      className={className}
      style={{ borderColor: cor, color: cor }}
    >
      {children}
    </button>
  )
}

function EtapaCard({
  rotulo,
  titulo,
  detalhe,
  checkboxLabel,
  checked,
  onToggle,
  acao,
  estado,
  checkboxDesabilitado,
}: {
  rotulo: string
  titulo: string
  detalhe: string
  checkboxLabel: string
  checked: boolean
  onToggle: () => void
  acao: ReactNode
  estado: EstadoEtapa
  checkboxDesabilitado?: boolean
}) {
  const inativa = estado === 'inativa'
  const corTitulo = inativa ? COR_INATIVA : colors.black
  const corDetalhe = inativa ? COR_INATIVA : colors.black

  return (
    <div
      className="flex h-full flex-col rounded-lg border bg-white p-3"
      style={{ borderColor: BORDA_CARD }}
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-[#999999]">{rotulo}</p>
      <p className="mt-1 text-base font-bold leading-snug" style={{ color: corTitulo }}>
        {titulo}
      </p>
      <p className="mt-2 flex-1 text-[13px] leading-[1.2] font-medium" style={{ color: corDetalhe }}>
        {detalhe}
      </p>
      <div className="mt-4 flex flex-col gap-4">
        <label
          className={`flex items-center gap-2 ${checkboxDesabilitado ? 'cursor-default' : 'cursor-pointer'}`}
        >
          <AppCheckbox
            checked={checked}
            onChange={onToggle}
            disabled={checkboxDesabilitado}
            readOnly={checkboxDesabilitado}
            aria-label={checkboxLabel}
            size="sm"
          />
          <span className="text-sm font-semibold" style={{ color: corDetalhe }}>
            {checkboxLabel}
          </span>
        </label>
        <div>{acao}</div>
      </div>
    </div>
  )
}

export default function TransparenciaSalarialTab({
  abaAtiva,
  onAbaChange,
}: {
  abaAtiva: InsightsDreAbaId
  onAbaChange: (id: InsightsDreAbaId) => void
}) {
  const ciclo = obterCicloRelatorio()

  const [etapas, setEtapas] = useState<EtapasRelatorio>({
    questionarioPreenchido: false,
    pdfBaixado: false,
    relatorioPublicado: false,
  })

  const [faixas, setFaixas] = useState(criarFaixasVazias())
  const [inputsFaixas, setInputsFaixas] = useState<
    Record<FaixaCargoId, Record<keyof FaixaCargoDados, string>>
  >(() =>
    FAIXAS_CARGO.reduce(
      (acc, { id }) => ({
        ...acc,
        [id]: {
          salarioHomens: '',
          salarioMulheres: '',
          numHomens: '',
          numMulheres: '',
        },
      }),
      {} as Record<FaixaCargoId, Record<keyof FaixaCargoDados, string>>,
    ),
  )

  const [salarioBrancos, setSalarioBrancos] = useState('')
  const [salarioNaoBrancos, setSalarioNaoBrancos] = useState('')

  const gapGenero = useMemo(() => calcularGapGeneroPonderado(faixas), [faixas])
  const mulheresLideranca = useMemo(() => calcularMulheresLideranca(faixas), [faixas])
  const gapRaca = useMemo(
    () => calcularGapPercentual(parseNumero(salarioBrancos), parseNumero(salarioNaoBrancos)),
    [salarioBrancos, salarioNaoBrancos],
  )

  const alertaEtapa = mensagemEtapaPendente(etapas)
  const todasEtapasConcluidas =
    etapas.questionarioPreenchido && etapas.pdfBaixado && etapas.relatorioPublicado

  function atualizarFaixa(
    faixaId: FaixaCargoId,
    campo: keyof FaixaCargoDados,
    valorTexto: string,
  ) {
    setInputsFaixas((anterior) => ({
      ...anterior,
      [faixaId]: { ...anterior[faixaId], [campo]: valorTexto },
    }))
    setFaixas((anterior) => ({
      ...anterior,
      [faixaId]: { ...anterior[faixaId], [campo]: parseNumero(valorTexto) },
    }))
  }

  return (
    <>
      <section style={{ backgroundColor: DRE_CORES.heroBg }} className="px-5 pb-10 pt-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <MenuInsightsDre ativa={abaAtiva} onChange={onAbaChange} />

          <header>
            <img className="mb-3 h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
            <h1 className="text-2xl font-normal leading-tight text-white sm:text-[1.85rem]">
              <span className="font-bold">
                Acompanhe os indicadores de equidade salarial da sua empresa e a conformidade com a
                Lei 14.611/2023.
              </span>{' '}
              Preencha os dados abaixo — os cálculos são automáticos.
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/90">
              <span>Iniciativa de Compliance</span>
              <span className="rounded-[4px] bg-[#CC9BDC] px-2 py-0.5 text-[10px] font-bold text-[#74218F]">
                Beta
              </span>
            </p>
          </header>

          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h2 className="text-[25px] font-bold text-black">Ciclo do Relatório Semestral</h2>
              <span
                className="rounded px-2 py-1 text-[10px] font-bold uppercase text-[#1DA1F2] bg-[#D2ECFC]"
              >
                {ciclo.rotulo}
              </span>
            </div>
            <p className="mb-3 text-sm text-black font-medium">
              O relatório oficial é gerado pelo MTE — não pela empresa (Lei 14.611/2023); Siga as 3
              etapas abaixo.
            </p>

            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
              <EtapaCard
                rotulo="Etapa 1 · Até 31 agosto"
                titulo="Preencher questionário complementar"
                detalhe="Acesse o Portal Emprega Brasil e responda o questionário sobre políticas de equidade e critérios de promoção."
                checkboxLabel="Questionário preenchido"
                checked={etapas.questionarioPreenchido}
                onToggle={() =>
                  setEtapas((anterior) => ({
                    ...anterior,
                    questionarioPreenchido: !anterior.questionarioPreenchido,
                  }))
                }
                estado={obterEstadoEtapa(1, etapas)}
                acao={
                  <BotaoGhost href={PORTAL_EMPREGA_BRASIL} ativo={obterEstadoEtapa(1, etapas) !== 'inativa'}>
                    Acessar portal emprega brasil
                  </BotaoGhost>
                }
              />
              <EtapaCard
                rotulo="Etapa 2 · A partir de setembro"
                titulo="Baixar PDF gerado pelo MTE"
                detalhe="O MTE gera o PDF automaticamente com base no eSocial + questionário. Disponível para download no mesmo portal."
                checkboxLabel="PDF baixado"
                checked={etapas.pdfBaixado}
                checkboxDesabilitado={!etapas.questionarioPreenchido}
                onToggle={() =>
                  setEtapas((anterior) => ({
                    ...anterior,
                    pdfBaixado: !anterior.pdfBaixado,
                  }))
                }
                estado={obterEstadoEtapa(2, etapas)}
                acao={
                  <BotaoGhost
                    ativo={obterEstadoEtapa(2, etapas) === 'ativa'}
                    disabled={!etapas.questionarioPreenchido}
                  >
                    Fazer upload do pdf aqui
                  </BotaoGhost>
                }
              />
              <EtapaCard
                rotulo="Etapa 3 · Até 30 setembro"
                titulo="Publicar nos canais da empresa"
                detalhe="Publique em site, LinkedIn ou intranet em local visível. Deve ficar no ar até o próximo ciclo (março 2027)."
                checkboxLabel="Relatório publicado"
                checked={etapas.relatorioPublicado}
                checkboxDesabilitado={!etapas.pdfBaixado}
                onToggle={() =>
                  setEtapas((anterior) => ({
                    ...anterior,
                    relatorioPublicado: !anterior.relatorioPublicado,
                  }))
                }
                estado={obterEstadoEtapa(3, etapas)}
                acao={
                  <BotaoGhost
                    ativo={obterEstadoEtapa(3, etapas) === 'ativa'}
                    disabled={!etapas.pdfBaixado}
                  >
                    Registrar publicação
                  </BotaoGhost>
                }
              />
            </div>

            <div
              className="mt-5 rounded-md px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-center"
              style={{
                backgroundColor: todasEtapasConcluidas ? DRE_CORES.blindagemBg : DRE_CORES.multaNr1Bg,
                color: todasEtapasConcluidas ? DRE_CORES.blindagemText : DRE_CORES.multaNr1Text,
              }}
              role="status"
            >
              {alertaEtapa}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            <CardMetrica
              titulo="Gap Salarial — Gênero"
              valor={formatarGapCard(gapGenero)}
              descricao="Mulheres ganham menos que homens"
              rodape="Média nacional: ±20%"
            />
            <CardMetrica
              titulo="Mulheres em liderança"
              valor={formatarGapCard(mulheresLideranca)}
              descricao="Nos cargos de gestão e diretoria"
              rodape="Meta recomendada: ≥40%"
            />
            <CardMetrica
              titulo="Gap Salarial — Raça"
              valor={formatarGapCard(gapRaca)}
              descricao="Não-brancos ganham menos que brancos"
              rodape="Média nacional: ±25%"
            />
          </div>

          <div
            className="rounded-lg border bg-white p-4 shadow-sm"
            style={{ borderColor: BORDA_CARD }}
          >
            <h2 className="text-[22px] font-bold text-black">Salário médio por faixa de cargo</h2>
            <p className="mt-1 text-[15px] text-black">
              Preencha os valores mensais brutos. O gap é calculado automaticamente.
            </p>

            <div className="mt-3 overflow-x-auto overflow-y-hidden rounded-lg">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr style={{ backgroundColor: HEADER_TABELA }}>
                    <th className={CLASSE_HEADER_CELULA}>Faixa</th>
                    <th className={CLASSE_HEADER_CELULA}>Salário médio: homens</th>
                    <th className={CLASSE_HEADER_CELULA}>Salário médio: mulheres</th>
                    <th className={CLASSE_HEADER_CELULA}>Número de homens</th>
                    <th className={CLASSE_HEADER_CELULA}>Número de mulheres</th>
                    <th className={CLASSE_HEADER_GAP}>Gap salarial</th>
                  </tr>
                </thead>
                <tbody>
                  {FAIXAS_CARGO.map(({ id, label }) => {
                    const faixa = faixas[id]
                    const gapFaixa = calcularGapPercentual(
                      faixa.salarioHomens,
                      faixa.salarioMulheres,
                    )
                    return (
                      <tr key={id} className="border-t" style={{ borderColor: BORDA_TABELA }}>
                        <td className={`${CLASSE_CELULA} font-bold text-black`}>{label}</td>
                        <td className={CLASSE_CELULA}>
                          <InputCelula
                            placeholder="Ex: R$1.000"
                            value={inputsFaixas[id].salarioHomens}
                            onChange={(valor) => atualizarFaixa(id, 'salarioHomens', valor)}
                            ariaLabel={`Salário médio homens — ${label}`}
                          />
                        </td>
                        <td className={CLASSE_CELULA}>
                          <InputCelula
                            placeholder="Ex: R$1.000"
                            value={inputsFaixas[id].salarioMulheres}
                            onChange={(valor) => atualizarFaixa(id, 'salarioMulheres', valor)}
                            ariaLabel={`Salário médio mulheres — ${label}`}
                          />
                        </td>
                        <td className={CLASSE_CELULA}>
                          <InputCelula
                            placeholder="Ex: 80"
                            value={inputsFaixas[id].numHomens}
                            onChange={(valor) => atualizarFaixa(id, 'numHomens', valor)}
                            ariaLabel={`Número de homens — ${label}`}
                          />
                        </td>
                        <td className={CLASSE_CELULA}>
                          <InputCelula
                            placeholder="Ex: 80"
                            value={inputsFaixas[id].numMulheres}
                            onChange={(valor) => atualizarFaixa(id, 'numMulheres', valor)}
                            ariaLabel={`Número de mulheres — ${label}`}
                          />
                        </td>
                        <td className={CLASSE_CELULA_GAP}>{formatarGap(gapFaixa)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div
            className="rounded-lg border bg-white p-4 shadow-sm"
            style={{ borderColor: BORDA_CARD }}
          >
            <h2 className="text-[22px] font-bold text-black">Gap salarial por Raça</h2>
            <p className="mt-1 text-[15px] text-black">
              Exigido no relatório semestral (Lei 14.611/2023).{' '}
              <span className="italic text-[#757575]">
                *Requer que sua empresa tenha coletado autodeclaração racial dos colaboradores.
              </span>
            </p>

            <div className="mt-4 overflow-x-auto overflow-y-hidden rounded-lg">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                <thead>
                  <tr style={{ backgroundColor: HEADER_TABELA }}>
                    <th className={CLASSE_HEADER_CELULA}>Salário médio: brancos</th>
                    <th className={CLASSE_HEADER_CELULA}>Salário médio: não brancos</th>
                    <th className={CLASSE_HEADER_GAP}>Gap salarial</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t" style={{ borderColor: BORDA_TABELA }}>
                    <td className={CLASSE_CELULA}>
                      <InputCelula
                        placeholder="Ex: R$1.000"
                        value={salarioBrancos}
                        onChange={setSalarioBrancos}
                        ariaLabel="Salário médio brancos"
                      />
                    </td>
                    <td className={CLASSE_CELULA}>
                      <InputCelula
                        placeholder="Ex: R$1.000"
                        value={salarioNaoBrancos}
                        onChange={setSalarioNaoBrancos}
                        ariaLabel="Salário médio não brancos"
                      />
                    </td>
                    <td className={CLASSE_CELULA_GAP}>{formatarGap(gapRaca)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div
            className="rounded-lg border bg-white p-4 shadow-sm"
            style={{ borderColor: BORDA_CARD }}
          >
            <h2 className="text-[22px] font-bold text-black">Histórico de Relatórios</h2>
            <p className="mt-1 text-[15px] text-black">
              Evolução dos indicadores de equidade ao longo dos relatórios semestrais.
            </p>

            <div className="mt-4 overflow-x-auto overflow-y-hidden rounded-lg">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr style={{ backgroundColor: HEADER_TABELA }}>
                    <th className={CLASSE_HEADER_CELULA}>Período</th>
                    <th className={CLASSE_HEADER_CELULA}>Gap por gênero</th>
                    <th className={CLASSE_HEADER_CELULA}>Gap por raça</th>
                    <th className={CLASSE_HEADER_CELULA}>Mulheres na liderança</th>
                    <th className={CLASSE_HEADER_CELULA}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t" style={{ borderColor: BORDA_TABELA }}>
                    <td className={`${CLASSE_CELULA} font-medium text-black`}>
                      {ciclo.periodoHistorico}
                    </td>
                    <td className={`${CLASSE_CELULA} text-[#666666]`}>{formatarGap(gapGenero)}</td>
                    <td className={`${CLASSE_CELULA} text-[#666666]`}>{formatarGap(gapRaca)}</td>
                    <td className={`${CLASSE_CELULA} text-[#666666]`}>
                      {formatarGap(mulheresLideranca)}
                    </td>
                    <td className={CLASSE_CELULA}>
                      <span
                        className="rounded px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: todasEtapasConcluidas
                            ? DRE_CORES.blindagemBg
                            : DRE_CORES.multaNr1Bg,
                          color: todasEtapasConcluidas
                            ? DRE_CORES.blindagemText
                            : DRE_CORES.multaNr1Text,
                        }}
                      >
                        {todasEtapasConcluidas ? 'Concluído' : 'Pendente'}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
