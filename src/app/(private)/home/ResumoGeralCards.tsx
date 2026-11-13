'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { Modal } from '@heroui/react'
import Button from '@/app/components/ui/appButton'
import { useAnimatedProgress } from '@/app/components/ui/animatedValue'
import { colors } from '@/app/colors'
import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import { registrarCtaNovoQuestionario } from '@/app/service/registrarUsoPlataforma'
import type { DocumentosTrabalhistasResponse } from '@/types/api/documento-trabalhista'
import type { ImpactoFinanceiroData } from '@/types/api/impacto-financeiro'
import type { InsightsRiscosData } from '@/types/api/insights-riscos'
import type { RelatorioComplianceTipo } from '@/app/(private)/relatorios/constants'
import { extrairData } from '@/utils/extrairData'
import { corBarraCobertura } from '@/utils/corBarraProgresso'
import {
  RELATORIOS_MODAL_OPCOES,
  RELATORIOS_MODAL_SOBRE,
  RESUMO_CARD_CORES,
  RESUMO_GERAL_MODAIS,
  type ResumoGeralModalConteudo,
  type ResumoGeralModalId,
} from './resumoGeral.constants'

type MetricasResumo = {
  pctNr1: number
  pctDocumentos: number
  scoreInsights: number
}

function BarraProgresso({ percentual, cor }: { percentual: number; cor: string }) {
  const largura = Math.min(100, Math.max(0, percentual))
  return (
    <div
      className="relative h-2.5 w-full overflow-hidden rounded-[2px]"
      style={{ backgroundColor: colors.white }}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-[2px]"
        style={{ width: `${largura}%`, backgroundColor: cor }}
      />
    </div>
  )
}

function CardMetrica({
  titulo,
  valor,
  labelBarra,
  percentual,
  fundo,
  loading,
  onClick,
}: {
  titulo: string
  valor: string
  labelBarra: string
  percentual: number
  fundo: string
  loading?: boolean
  onClick: () => void
}) {
  const percentualAnimado = useAnimatedProgress(loading ? 0 : percentual, {
    durationMs: 900,
    animateOnChange: true,
  })
  const cor = corBarraCobertura(percentual)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-busy={loading || undefined}
      className="flex w-full cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left shadow-sm transition-opacity hover:opacity-95 disabled:cursor-wait"
      style={{ backgroundColor: fundo }}
    >
      <p className="text-sm font-semibold text-black">{titulo}</p>
      <div className="mt-2.5">
        {loading ? (
          <div className="animate-pulse" aria-label="Carregando">
            <div className="mb-1 flex items-end justify-between gap-2">
              <div className="h-8 w-16 rounded bg-black/10" />
              <div className="mb-0.5 h-3 w-14 rounded bg-black/10" />
            </div>
            <div className="h-2.5 w-full rounded-[2px] bg-black/10" />
          </div>
        ) : (
          <>
            <div className="mb-1 flex items-end justify-between gap-2">
              <p className="text-3xl font-bold leading-none tracking-tight text-black">{valor}</p>
              <span className="pb-0.5 text-xs font-medium text-black">{labelBarra}</span>
            </div>
            <BarraProgresso percentual={percentualAnimado} cor={cor} />
          </>
        )}
      </div>
    </button>
  )
}

function CardRelatorios({ loading, onClick }: { loading?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-busy={loading || undefined}
      className="flex w-full cursor-pointer flex-col rounded-[8px] border border-slate-200 bg-white px-2.5 py-2 text-left shadow-sm transition-opacity hover:opacity-95 disabled:cursor-wait"
    >
      {loading ? (
        <div className="animate-pulse" aria-label="Carregando">
          <div className="flex items-start justify-between gap-2">
            <div className="h-4 w-36 rounded bg-black/10" />
            <div className="h-4 w-12 rounded bg-black/10" />
          </div>
          <div className="mt-2 h-8 w-32 rounded bg-black/10" />
          <div className="mt-2 h-3.5 w-48 rounded bg-black/10" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-black">Relatórios disponíveis</p>
            <span className="text-sm font-semibold" style={{ color: colors.blueButton }}>
              Baixar
            </span>
          </div>
          <p className="mt-1 text-3xl font-bold leading-none text-black">Relatórios</p>
          <p className="mt-1.5 text-sm font-medium text-black">
            Emita seus relatórios sob demanda
          </p>
        </>
      )}
    </button>
  )
}

function ModalShell({
  isOpen,
  onClose,
  titulo,
  children,
}: {
  isOpen: boolean
  onClose: () => void
  titulo: string
  children: ReactNode
}) {
  return (
    <Modal isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="w-full max-w-[440px] rounded-xl bg-white p-6 text-black shadow-xl">
            <Modal.Header className="mb-2 flex flex-col items-start gap-2 p-0">
              <img
                src="/betaProfileMan2.png"
                alt=""
                className="h-10 w-10 shrink-0"
                aria-hidden
              />
              <Modal.Heading className="text-[22px] font-bold text-black">{titulo}</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="px-0 py-0">{children}</Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

function ListaModulo({ itens }: { itens: string[] }) {
  return (
    <div className="mt-3">
      <p className="text-xs font-normal text-black">O que está no módulo:</p>
      <ul className="mt-3 space-y-2">
        {itens.map((item) => (
          <li key={item} className="flex items-center gap-2.5 text-sm text-black">
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: '#EEEEEE' }}
              aria-hidden
            >
              <Check className="h-3 w-3 text-black" strokeWidth={2} />
            </span>
            <span className="font-semibold">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ModalModulo({
  aberto,
  conteudo,
  onClose,
  semQuestionario = false,
}: {
  aberto: boolean
  conteudo: ResumoGeralModalConteudo
  onClose: () => void
  /** Empty state: só Adequação à NR1 exibe CTA de novo questionário. */
  semQuestionario?: boolean
}) {
  const router = useRouter()
  const mostrarFazerQuestionarioNr1 = conteudo.id === 'nr1' && semQuestionario

  return (
    <ModalShell isOpen={aberto} onClose={onClose} titulo={conteudo.titulo}>
      <div>
        <p className="text-[12px] font-medium text-black">Sobre</p>
        {conteudo.sobre.map((paragrafo) => (
          <p key={paragrafo} className="mt-2 text-[14px] leading-[1.3] text-black font-medium">
            {paragrafo}
          </p>
        ))}
        {conteudo.itensModulo ? <ListaModulo itens={conteudo.itensModulo} /> : null}
        <div className="mt-3 flex flex-col gap-2">
          <Button
            text="Fechar"
            onPress={onClose}
            style={{
              backgroundColor: '#E5E7EB',
              color: colors.black,
              width: '100%',
              fontWeight: 600,
            }}
          />
          {mostrarFazerQuestionarioNr1 ? (
            <Button
              text="Fazer questionário NR1"
              onPress={() => {
                onClose()
                registrarCtaNovoQuestionario()
                router.push('/questionnaire/new')
              }}
              style={{
                backgroundColor: colors.blueButton,
                width: '100%',
                fontWeight: 600,
              }}
            />
          ) : conteudo.hrefPagina && conteudo.labelAcao ? (
            <Button
              text={conteudo.labelAcao}
              onPress={() => {
                onClose()
                router.push(conteudo.hrefPagina!)
              }}
              style={{
                backgroundColor: colors.blueButton,
                width: '100%',
                fontWeight: 600,
              }}
            />
          ) : null}
        </div>
      </div>
    </ModalShell>
  )
}

function ModalRelatorios({ aberto, onClose }: { aberto: boolean; onClose: () => void }) {
  const router = useRouter()
  const [selecionado, setSelecionado] = useState<RelatorioComplianceTipo | null>(null)

  useEffect(() => {
    if (aberto) setSelecionado(null)
  }, [aberto])

  return (
    <ModalShell isOpen={aberto} onClose={onClose} titulo="Relatórios">
      <div>
        <p className="text-[12px] font-medium text-black">Sobre</p>
        <p className="mt-2 text-[14px] leading-[1.3] font-medium text-black">
          {RELATORIOS_MODAL_SOBRE}
        </p>

        <p className="mt-3 text-xs font-normal text-black">Selecione o relatório a baixar:</p>
        <div className="mt-3 space-y-2" role="radiogroup" aria-label="Relatório a baixar">
          {RELATORIOS_MODAL_OPCOES.map((opcao) => {
            const ativo = selecionado === opcao.tipo
            return (
              <label
                key={opcao.tipo}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-black"
              >
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                  style={{
                    borderColor: ativo ? colors.blueButton : '#CBD5E1',
                  }}
                >
                  {ativo ? (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: colors.blueButton }}
                    />
                  ) : null}
                </span>
                <input
                  type="radio"
                  className="sr-only"
                  name="relatorio-home"
                  value={opcao.tipo}
                  checked={ativo}
                  onChange={() => setSelecionado(opcao.tipo)}
                />
                <span className="font-semibold">{opcao.label}</span>
              </label>
            )
          })}
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <Button
            text="Fechar"
            onPress={onClose}
            style={{
              backgroundColor: '#E5E7EB',
              color: colors.black,
              width: '100%',
              fontWeight: 600,
            }}
          />
          <Button
            text="Acessar relatório"
            isDisabled={!selecionado}
            onPress={() => {
              if (!selecionado) return
              const href = RELATORIOS_MODAL_OPCOES.find((o) => o.tipo === selecionado)?.href
              if (!href) return
              onClose()
              router.push(href)
            }}
            style={{
              backgroundColor: colors.blueButton,
              width: '100%',
              fontWeight: 600,
            }}
          />
        </div>
      </div>
    </ModalShell>
  )
}

export default function ResumoGeralCards({
  semQuestionario = false,
}: {
  /** Empty state: usuário sem questionários na home. */
  semQuestionario?: boolean
}) {
  const [metricas, setMetricas] = useState<MetricasResumo>({
    pctNr1: 0,
    pctDocumentos: 0,
    scoreInsights: 0,
  })
  const [semQuestionarioApi, setSemQuestionarioApi] = useState(false)
  const [loadingMetricas, setLoadingMetricas] = useState(true)
  const [modalAberto, setModalAberto] = useState<ResumoGeralModalId | null>(null)

  const emptyState = semQuestionario || semQuestionarioApi

  const carregar = useCallback(async () => {
    setLoadingMetricas(true)
    const dataRef = encodeURIComponent(dataEmissaoRelatorioHoje())

    try {
      const [nr1, documentos, insights] = await Promise.allSettled([
        nextClient<ImpactoFinanceiroData | { data: ImpactoFinanceiroData }>(
          '/api/empresa/impacto-financeiro',
        ),
        nextClient<DocumentosTrabalhistasResponse | { data: DocumentosTrabalhistasResponse }>(
          '/api/documento-trabalhista/empresa',
        ),
        nextClient<InsightsRiscosData | { data: InsightsRiscosData }>(
          `/api/questionario/insights-riscos?dataReferencia=${dataRef}`,
        ),
      ])

      let pctNr1 = 0
      let pctDocumentos = 0
      let scoreInsights = 0
      let semQuestApi = false

      if (nr1.status === 'fulfilled') {
        const data = extrairData(nr1.value)
        pctNr1 = Math.round((data.protecaoSentia?.percentualProtecao ?? 0) * 100)
        semQuestApi = data.estado === 'sem_questionario_finalizado'
      }

      if (documentos.status === 'fulfilled') {
        const data = extrairData(documentos.value)
        pctDocumentos = data.cobertura?.percentual ?? 0
      }

      if (insights.status === 'fulfilled') {
        const data = extrairData(insights.value)
        scoreInsights = data.scoreRisco?.score ?? 0
      } else if (
        insights.status === 'rejected' &&
        insights.reason instanceof NextClientError &&
        insights.reason.status === 404
      ) {
        scoreInsights = 0
        semQuestApi = true
      }

      setSemQuestionarioApi(semQuestApi)
      setMetricas({ pctNr1, pctDocumentos, scoreInsights })
    } finally {
      setLoadingMetricas(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const valorInsights = emptyState
    ? '0/0'
    : `${metricas.scoreInsights}/100`

  return (
    <>
      <div className="mb-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <CardMetrica
          titulo="Adequação à NR1"
          valor={`${metricas.pctNr1}%`}
          labelBarra="Blindagem"
          percentual={metricas.pctNr1}
          fundo={emptyState ? RESUMO_CARD_CORES.emptyBg : RESUMO_CARD_CORES.nr1Bg}
          loading={loadingMetricas}
          onClick={() => setModalAberto('nr1')}
        />
        <CardMetrica
          titulo="Documentos Trabalhistas"
          valor={`${metricas.pctDocumentos}%`}
          labelBarra="Cobertura"
          percentual={metricas.pctDocumentos}
          fundo={emptyState ? RESUMO_CARD_CORES.emptyBg : RESUMO_CARD_CORES.documentosBg}
          loading={loadingMetricas}
          onClick={() => setModalAberto('documentos')}
        />
        <CardMetrica
          titulo="Insights e Riscos"
          valor={valorInsights}
          labelBarra="Score"
          percentual={emptyState ? 0 : metricas.scoreInsights}
          fundo={emptyState ? RESUMO_CARD_CORES.emptyBg : RESUMO_CARD_CORES.insightsBg}
          loading={loadingMetricas}
          onClick={() => setModalAberto('insights')}
        />
        <CardRelatorios
          loading={loadingMetricas}
          onClick={() => setModalAberto('relatorios')}
        />
      </div>

      <ModalModulo
        aberto={modalAberto === 'nr1'}
        conteudo={RESUMO_GERAL_MODAIS.nr1}
        semQuestionario={emptyState}
        onClose={() => setModalAberto(null)}
      />
      <ModalModulo
        aberto={modalAberto === 'documentos'}
        conteudo={RESUMO_GERAL_MODAIS.documentos}
        onClose={() => setModalAberto(null)}
      />
      <ModalModulo
        aberto={modalAberto === 'insights'}
        conteudo={RESUMO_GERAL_MODAIS.insights}
        onClose={() => setModalAberto(null)}
      />
      <ModalRelatorios
        aberto={modalAberto === 'relatorios'}
        onClose={() => setModalAberto(null)}
      />
    </>
  )
}
