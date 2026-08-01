'use client'

import { useMemo } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { colors } from '@/app/colors'
import EmpresaLogoAvatar from '@/app/components/ui/empresaLogoAvatar'
import type { QuestionarioRelatorioDetalhe } from '@/types/models/questionario'
import { logoDoQuestionario } from '@/utils/logoEscopo'
import {
  duracaoTextoColeta,
  formatarDataCabecalho,
  iniciaisNome,
  LAUDO_TIPO_ROTULO,
  META_REFERENCIA_PGR,
  NOTA_CABECALHO,
  NOTA_CABECALHO_TITULO,
} from '@/app/(private)/relatorio/[questionarioId]/insights/insightsRelatorioShared'

function MiniField({
  label,
  value,
  valueClassName = 'text-sm',
}: {
  label: string
  value: string
  valueClassName?: string
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium tracking-wide" style={{ color: colors.grayText }}>
        {label}
      </p>
      <p
        className={`mt-0.5 whitespace-nowrap font-bold ${valueClassName}`}
        style={{ color: colors.black }}
        title={value}
      >
        {value}
      </p>
    </div>
  )
}

export type EstatisticasCabecalho = {
  questionarioId: string
  totalRespondentes: number
}

type Props = {
  questionario: QuestionarioRelatorioDetalhe
  estatisticas: EstatisticasCabecalho
  gerandoPdf?: boolean
  onBaixarPdf?: () => void
  /** Refetch do questionário quando logoUrl assinada expira. */
  onLogoError?: () => void
}

export default function RelatorioInsightsCabecalho({
  questionario,
  estatisticas,
  gerandoPdf = false,
  onBaixarPdf,
  onLogoError,
}: Props) {
  const nomeResponsavelExibicao = useMemo(
    () =>
      questionario?.nomeResponsavelInterno?.trim() ||
      questionario?.responsavel?.nome?.trim() ||
      '',
    [questionario?.nomeResponsavelInterno, questionario?.responsavel?.nome],
  )

  const emailResponsavelExibicao = useMemo(
    () =>
      questionario?.emailResponsavelInterno?.trim() ||
      questionario?.responsavel?.email?.trim() ||
      '',
    [questionario?.emailResponsavelInterno, questionario?.responsavel?.email],
  )

  const enviosPainel = useMemo(() => {
    const convidadosRaw =
      questionario?.totalEnvios ??
      questionario?.maximoEnvios ??
      questionario?.empresa?.totalColaboradores
    const convidados =
      typeof convidadosRaw === 'number' && !Number.isNaN(convidadosRaw) ? convidadosRaw : 0
    const respondentes = estatisticas?.totalRespondentes ?? 0
    const naoRespondentes = convidados > 0 ? Math.max(0, convidados - respondentes) : 0
    const taxaResposta =
      convidados > 0 ? `${Math.round((respondentes / convidados) * 100)}%` : '—'
    return { convidados, respondentes, naoRespondentes, taxaResposta }
  }, [
    questionario?.totalEnvios,
    questionario?.maximoEnvios,
    questionario?.empresa?.totalColaboradores,
    estatisticas?.totalRespondentes,
  ])

  const logo = useMemo(() => logoDoQuestionario(questionario), [questionario])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium" style={{ color: colors.grayText }}>
            Empresa
          </p>
          <div className="mt-1 flex min-w-0 items-center gap-3">
            <EmpresaLogoAvatar
              logoUrl={logo.logoUrl}
              nomeFantasia={logo.nomeFantasia}
              razaoSocial={logo.razaoSocial}
              onLogoError={onLogoError}
            />
            <p
              className="truncate text-2xl font-bold leading-none sm:text-[28px]"
              style={{ color: colors.black }}
            >
              {questionario.empresa?.nomeFantasia?.trim() ||
                questionario.empresa?.razaoSocial?.trim() ||
                '—'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="space-y-2 px-4 pt-3 pb-3 sm:px-5">
          <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
            {LAUDO_TIPO_ROTULO}
          </p>
          <div className="flex flex-row items-start justify-between gap-4">
            <h2 className="min-w-0 flex-1 text-2xl font-bold leading-tight text-slate-900 sm:text-[26px] xl:text-[28px]">
              {questionario.titulo ?? 'Relatório'}
            </h2>
            <div
              className="mt-3 flex shrink-0 flex-nowrap items-center divide-x divide-slate-200 text-[11px] font-medium"
              style={{ color: colors.grayText }}
            >
              <span className="whitespace-nowrap pr-3">{`LT-NR1-${new Date().getFullYear()}`}</span>
              <span className="whitespace-nowrap px-3">
                Emissão:{' '}
                {questionario.dataEmissaoRelatorio
                  ? formatarDataCabecalho(questionario.dataEmissaoRelatorio)
                  : new Date().toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
              </span>
              <span className="whitespace-nowrap pl-3">{META_REFERENCIA_PGR}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl px-4 py-4 sm:px-5 sm:py-4" style={{ backgroundColor: '#EDF3FD' }}>
        <div
          data-pdf-grid="laudo-cabecalho-topo"
          className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,auto)_minmax(0,1.2fr)_auto] lg:items-center lg:gap-x-0 *:pr-4 sm:*:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-4 sm:[&>*+*]:pl-5"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
              Responsável interno
            </p>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  nomeResponsavelExibicao
                    ? ''
                    : 'bg-slate-100 text-slate-400 opacity-70 ring-1 ring-slate-200/80'
                }`}
                style={
                  nomeResponsavelExibicao
                    ? { backgroundColor: colors.pinkLight, color: colors.pinkText }
                    : undefined
                }
                aria-hidden
              >
                {iniciaisNome(nomeResponsavelExibicao) || '—'}
              </div>
              <div className="min-w-0">
                <p
                  className={`truncate text-sm leading-tight ${
                    nomeResponsavelExibicao
                      ? 'font-bold text-slate-900'
                      : 'font-medium text-slate-400'
                  }`}
                  style={nomeResponsavelExibicao ? { color: colors.black } : undefined}
                >
                  {nomeResponsavelExibicao || 'Responsável interno'}
                </p>
                <p
                  className={`truncate text-[11px] ${emailResponsavelExibicao ? '' : 'text-slate-400'}`}
                  style={emailResponsavelExibicao ? { color: colors.grayText } : undefined}
                >
                  {emailResponsavelExibicao || 'E-mail do responsável interno'}
                </p>
              </div>
            </div>
          </div>
          <MiniField label="Abertura coleta" value={formatarDataCabecalho(questionario.dataInicio)} />
          <MiniField label="Encerramento coleta" value={formatarDataCabecalho(questionario.dataFim)} />
          <MiniField
            label="Duração"
            value={duracaoTextoColeta(questionario.dataInicio, questionario.dataFim)}
          />
          <MiniField label="Anonimização dos dados" value="Respostas individuais inacessíveis" />
          {onBaixarPdf ? (
            <button
              type="button"
              data-pdf-exclude
              onClick={onBaixarPdf}
              disabled={gerandoPdf}
              className="inline-flex shrink-0 items-center gap-1.5 self-center justify-self-end text-sm font-semibold hover:underline disabled:pointer-events-none disabled:opacity-40"
              style={{ color: colors.blue }}
            >
              Baixar PDF
              {gerandoPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            </button>
          ) : null}
        </div>

        <div className="my-4 border-t border-black" />

        <div
          data-pdf-grid="laudo-cabecalho-stats"
          className="grid grid-cols-2 gap-y-4 lg:grid-cols-[repeat(4,auto)_minmax(0,1fr)] lg:items-start lg:gap-x-0 *:pr-4 sm:*:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-4 sm:[&>*+*]:pl-5"
        >
          <MiniField
            label="Colaboradores convidados"
            value={String(enviosPainel.convidados)}
            valueClassName="text-2xl sm:text-[22px] leading-none"
          />
          <MiniField
            label="Respondentes"
            value={String(enviosPainel.respondentes)}
            valueClassName="text-2xl sm:text-[22px] leading-none"
          />
          <MiniField
            label="Não respondentes"
            value={String(enviosPainel.naoRespondentes)}
            valueClassName="text-2xl sm:text-[22px] leading-none"
          />
          <MiniField
            label="Taxa de resposta"
            value={enviosPainel.taxaResposta}
            valueClassName="text-2xl sm:text-[22px] leading-none"
          />
          <p className="col-span-2 text-xs leading-relaxed text-slate-700 lg:col-span-1">
            <span className="font-bold text-slate-900">{NOTA_CABECALHO_TITULO}</span> {NOTA_CABECALHO}
          </p>
        </div>
      </div>
    </div>
  )
}
