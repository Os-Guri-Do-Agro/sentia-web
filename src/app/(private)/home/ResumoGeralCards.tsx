'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Check, TriangleAlert } from 'lucide-react'
import { Modal } from '@heroui/react'
import Button from '@/app/components/ui/appButton'
import { useAnimatedProgress } from '@/app/components/ui/animatedValue'
import { colors } from '@/app/colors'
import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'
import { usePrivateArea } from '@/app/(private)/privateAreaContext'
import { IconeResumoRelatoriosSparkle } from '@/icons/icons'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import { registrarCtaNovoQuestionario } from '@/app/service/registrarUsoPlataforma'
import type { DocumentosTrabalhistasResponse } from '@/types/api/documento-trabalhista'
import type { ImpactoFinanceiroData } from '@/types/api/impacto-financeiro'
import type { InsightsRiscosData } from '@/types/api/insights-riscos'
import type { DenunciaCardHome } from '@/types/denunciaPainel'
import type { RelatorioComplianceTipo } from '@/app/(private)/relatorios/constants'
import { extrairData } from '@/utils/extrairData'
import { formatarMoedaCompacta } from '@/utils/formatarMoedaCompacta'
import { corBarraCobertura } from '@/utils/corBarraProgresso'
import {
  RELATORIOS_MODAL_OPCOES,
  RELATORIOS_MODAL_SOBRE,
  RESUMO_BARRA_EMPTY_TRACK,
  RESUMO_BARRA_TRACK,
  RESUMO_CARD_EMPTY_BG,
  RESUMO_GERAL_MODAIS,
  type ResumoGeralModalConteudo,
  type ResumoGeralModalId,
} from './resumoGeral.constants'

type MetricasResumo = {
  totalAnualExposicao: number
  pctNr1: number
  pctDocumentos: number
  totalDocumentos: number
  scoreInsights: number
  denunciasNaoResolvidas: number
  denunciasTempoMedioRespostaDias: number
}

function BarraProgresso({
  percentual,
  cor,
  trilha = RESUMO_BARRA_TRACK,
}: {
  percentual: number
  cor: string
  trilha?: string
}) {
  const largura = Math.min(100, Math.max(0, percentual))
  return (
    <div
      className="relative h-1.5 w-full overflow-hidden rounded-[2px] 2xl:h-2"
      style={{ backgroundColor: trilha }}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-[2px]"
        style={{ width: `${largura}%`, backgroundColor: cor }}
      />
    </div>
  )
}

const CARD_SHELL =
  'flex min-h-[98px] min-w-0 w-full cursor-pointer flex-col justify-between rounded-[8px] border border-[#E3E3E3] px-2.5 py-3 text-left shadow-none transition-opacity hover:opacity-95 disabled:cursor-wait 2xl:min-h-[100px] 2xl:px-3 2xl:py-3'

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
  const trilha =
    fundo === RESUMO_CARD_EMPTY_BG ? RESUMO_BARRA_EMPTY_TRACK : RESUMO_BARRA_TRACK
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-busy={loading || undefined}
      className={CARD_SHELL}
      style={{ backgroundColor: fundo }}
    >
      <p className="truncate text-[11px] font-semibold leading-tight text-black 2xl:text-sm">
        {titulo}
      </p>
      <div className="mt-1.5 2xl:mt-2.5">
        {loading ? (
          <div className="animate-pulse" aria-label="Carregando">
            <div className="mb-1 flex items-end justify-between gap-1">
              <div className="h-6 w-12 rounded bg-black/10 2xl:h-8 2xl:w-16" />
              <div className="mb-0.5 h-2.5 w-10 rounded bg-black/10" />
            </div>
            <div className="h-1.5 w-full rounded-[2px] bg-black/10 2xl:h-2" />
          </div>
        ) : (
          <>
            <div className="mb-1 flex items-end justify-between gap-1">
              <p className="min-w-0 truncate text-2xl font-bold leading-none tracking-tight text-black 2xl:text-[2rem]">
                {valor}
              </p>
              <span className="shrink-0 pb-0.5 text-[10px] font-medium text-black 2xl:text-xs">
                {labelBarra}
              </span>
            </div>
            <BarraProgresso percentual={percentualAnimado} cor={cor} trilha={trilha} />
          </>
        )}
      </div>
    </button>
  )
}

function CardInfo({
  titulo,
  valor,
  subtitulo,
  fundo,
  loading,
  onClick,
  valorNode,
}: {
  titulo: string
  valor?: string
  subtitulo: string
  fundo: string
  loading?: boolean
  onClick: () => void
  valorNode?: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-busy={loading || undefined}
      className={CARD_SHELL}
      style={{ backgroundColor: fundo }}
    >
      <p className="truncate text-[11px] font-semibold leading-tight text-black 2xl:text-sm">
        {titulo}
      </p>
      {loading ? (
        <div className="mt-1.5 animate-pulse 2xl:mt-2.5" aria-label="Carregando">
          <div className="h-6 w-20 rounded bg-black/10 2xl:h-8 2xl:w-28" />
          <div className="mt-1.5 h-2.5 w-28 rounded bg-black/10" />
        </div>
      ) : (
        <div className="mt-1.5 min-w-0 2xl:mt-2.5">
          {valorNode ?? (
            <p className="truncate text-2xl font-bold leading-none tracking-tight text-black 2xl:text-[2rem]">
              {valor}
            </p>
          )}
          <p className="mt-1.5 truncate text-[10px] font-medium text-[#888888] 2xl:mt-2 2xl:text-xs">
            {subtitulo}
          </p>
        </div>
      )}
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
      className={`${CARD_SHELL} border-transparent text-white`}
      style={{ backgroundColor: '#52187D' }}
    >
      {loading ? (
        <div className="animate-pulse" aria-label="Carregando">
          <div className="flex items-start justify-between gap-1">
            <div className="h-4 w-5 rounded bg-white/20" />
            <div className="h-4 w-14 rounded-full bg-white/20" />
          </div>
          <div className="mt-1.5 h-6 w-24 rounded bg-white/20 2xl:h-8" />
          <div className="mt-1.5 h-2.5 w-32 rounded bg-white/20" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-1.5">
            <IconeResumoRelatoriosSparkle className="mt-0.5 h-4 w-[18px] shrink-0 2xl:h-5 2xl:w-6" />
            <span
              className="shrink-0 rounded-[3px] px-2 py-0.5 text-[10px] font-semibold 2xl:px-2.5 2xl:text-xs"
              style={{ backgroundColor: 'rgba(233, 224, 252, 0.8)', color: '#7D24E7' }}
            >
              Baixar já
            </span>
          </div>
          <p className="mt-1 truncate text-2xl font-normal leading-none text-white 2xl:mt-1.5 2xl:text-[2rem]">
            Relatórios
          </p>
          <p className="mt-1.5 truncate text-[10px] font-medium text-white/90 2xl:text-sm">
            Seus relatórios sob demanda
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
  /** Empty state: NR1 e Insights exibem CTA de novo questionário. */
  semQuestionario?: boolean
}) {
  const router = useRouter()
  const mostrarFazerQuestionarioNr1 =
    semQuestionario && (conteudo.id === 'nr1' || conteudo.id === 'insights')
  const avisoEmpty =
    semQuestionario && (conteudo.id === 'nr1' || conteudo.id === 'insights')
      ? (
          <>
            <span className="font-semibold">Atenção:</span> Os dados neste painel requerem o
            questionário de{' '}
            <span className="font-semibold">avaliação de riscos psicossociais</span> (NR1).
          </>
        )
      : semQuestionario && conteudo.id === 'documentos'
        ? (
            <>
              <span className="font-semibold">Atenção:</span> Os dados neste painel requerem
              revisão.
            </>
          )
        : null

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
        {avisoEmpty ? (
          <p
            className="mt-3 flex items-start gap-1.5 text-[13px] font-normal leading-[1.35]"
            style={{ color: '#EA580C' }}
          >
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden />
            <span>{avisoEmpty}</span>
          </p>
        ) : null}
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

function ModalRelatorios({
  aberto,
  onClose,
  semQuestionario = false,
}: {
  aberto: boolean
  onClose: () => void
  /** Empty state: desabilita relatórios que exigem questionário NR1. */
  semQuestionario?: boolean
}) {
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
            const desabilitado = Boolean(semQuestionario && opcao.requerQuestionarioNr1)
            const ativo = selecionado === opcao.tipo
            return (
              <label
                key={opcao.tipo}
                className={`flex items-center gap-2.5 text-sm ${
                  desabilitado ? 'cursor-not-allowed text-[#C4C4C4]' : 'cursor-pointer text-black'
                }`}
              >
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                  style={{
                    borderColor: desabilitado
                      ? '#D4D4D4'
                      : ativo
                        ? colors.blueButton
                        : '#CBD5E1',
                  }}
                >
                  {ativo && !desabilitado ? (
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
                  disabled={desabilitado}
                  onChange={() => {
                    if (desabilitado) return
                    setSelecionado(opcao.tipo)
                  }}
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
  const { isAdmin, acessoCanalDenuncias } = usePrivateArea()
  /** Mesma regra do item Denúncias no menu lateral. */
  const acessoDenuncias = isAdmin && acessoCanalDenuncias

  const [metricas, setMetricas] = useState<MetricasResumo>({
    totalAnualExposicao: 0,
    pctNr1: 0,
    pctDocumentos: 0,
    totalDocumentos: 0,
    scoreInsights: 0,
    denunciasNaoResolvidas: 0,
    denunciasTempoMedioRespostaDias: 0,
  })
  const [semQuestionarioApi, setSemQuestionarioApi] = useState(false)
  const [loadingMetricas, setLoadingMetricas] = useState(true)
  const [modalAberto, setModalAberto] = useState<ResumoGeralModalId | null>(null)

  const emptyState = semQuestionario || semQuestionarioApi
  const fundoEmpty = emptyState ? RESUMO_CARD_EMPTY_BG : colors.white

  const carregar = useCallback(async () => {
    setLoadingMetricas(true)
    const dataRef = encodeURIComponent(dataEmissaoRelatorioHoje())

    try {
      const [impacto, documentos, insights, denuncias] = await Promise.allSettled([
        nextClient<ImpactoFinanceiroData | { data: ImpactoFinanceiroData }>(
          '/api/empresa/impacto-financeiro',
        ),
        nextClient<DocumentosTrabalhistasResponse | { data: DocumentosTrabalhistasResponse }>(
          '/api/documento-trabalhista/empresa',
        ),
        nextClient<InsightsRiscosData | { data: InsightsRiscosData }>(
          `/api/questionario/insights-riscos?dataReferencia=${dataRef}`,
        ),
        acessoDenuncias
          ? nextClient<DenunciaCardHome | { data: DenunciaCardHome }>('/api/denuncia/card')
          : Promise.resolve(null),
      ])

      let totalAnualExposicao = 0
      let pctNr1 = 0
      let pctDocumentos = 0
      let totalDocumentos = 0
      let scoreInsights = 0
      let denunciasNaoResolvidas = 0
      let denunciasTempoMedioRespostaDias = 0
      let semQuestApi = false

      if (impacto.status === 'fulfilled') {
        const data = extrairData(impacto.value)
        // Exposição sempre usa o cálculo setorial — sem empty state.
        totalAnualExposicao = data.custoEvitavel?.totalAnual ?? 0
        pctNr1 = Math.round((data.protecaoSentia?.percentualProtecao ?? 0) * 100)
        semQuestApi = data.estado === 'sem_questionario_finalizado'
      }

      if (documentos.status === 'fulfilled') {
        const data = extrairData(documentos.value)
        pctDocumentos = data.cobertura?.percentual ?? 0
        totalDocumentos = data.cobertura?.total ?? 0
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

      if (acessoDenuncias && denuncias.status === 'fulfilled' && denuncias.value != null) {
        const card = extrairData(denuncias.value)
        denunciasNaoResolvidas = card.naoResolvidas ?? 0
        denunciasTempoMedioRespostaDias = card.tempoMedioRespostaDias ?? 0
      }

      setSemQuestionarioApi(semQuestApi)
      setMetricas({
        totalAnualExposicao,
        pctNr1,
        pctDocumentos,
        totalDocumentos,
        scoreInsights,
        denunciasNaoResolvidas,
        denunciasTempoMedioRespostaDias,
      })
    } finally {
      setLoadingMetricas(false)
    }
  }, [acessoDenuncias])

  useEffect(() => {
    carregar()
  }, [carregar])

  const valorInsights = emptyState
    ? '0/0'
    : `${metricas.scoreInsights}/100`

  // Sem questionário finalizado não há blindagem NR1 — o percentual da API
  // mede proteção já conquistada (laudo/plano/comunicação), então fica zerado.
  const pctNr1Exibido = emptyState ? 0 : metricas.pctNr1

  // Documentos é checklist independente do questionário: só fica cinza
  // (empty state) quando não há nenhum documento retornado.
  const documentosEmpty = !loadingMetricas && metricas.totalDocumentos === 0
  const fundoDocumentos = documentosEmpty ? RESUMO_CARD_EMPTY_BG : colors.white

  const gridCols = acessoDenuncias ? 'grid-cols-6' : 'grid-cols-5'

  return (
    <>
      <div className={`mb-6 grid w-full gap-1.5 sm:gap-2 2xl:gap-2.5 ${gridCols}`}>
        <CardInfo
          titulo="Exposição estimada"
          valor={formatarMoedaCompacta(metricas.totalAnualExposicao, { sufixo: '/ano' })}
          subtitulo="Cálculo por média setorial"
          fundo={colors.white}
          loading={loadingMetricas}
          onClick={() => setModalAberto('exposicao')}
        />
        <CardMetrica
          titulo="Adequação à NR1"
          valor={`${pctNr1Exibido}%`}
          labelBarra="Blindagem"
          percentual={pctNr1Exibido}
          fundo={fundoEmpty}
          loading={loadingMetricas}
          onClick={() => setModalAberto('nr1')}
        />
        <CardMetrica
          titulo="Documentos Trabalhistas"
          valor={`${metricas.pctDocumentos}%`}
          labelBarra="Cobertura"
          percentual={metricas.pctDocumentos}
          fundo={fundoDocumentos}
          loading={loadingMetricas}
          onClick={() => setModalAberto('documentos')}
        />
        <CardMetrica
          titulo="Insights e Riscos"
          valor={valorInsights}
          labelBarra="Score"
          percentual={emptyState ? 0 : metricas.scoreInsights}
          fundo={fundoEmpty}
          loading={loadingMetricas}
          onClick={() => setModalAberto('insights')}
        />
        {acessoDenuncias ? (
          <CardInfo
            titulo="Denúncias"
            subtitulo={`Tempo médio resposta: ${metricas.denunciasTempoMedioRespostaDias} ${
              metricas.denunciasTempoMedioRespostaDias === 1 ? 'dia' : 'dias'
            }`}
            fundo={fundoEmpty}
            loading={loadingMetricas}
            onClick={() => setModalAberto('denuncias')}
            valorNode={
              <div className="flex items-end justify-between gap-1">
                <p className="text-2xl font-bold leading-none tracking-tight text-black 2xl:text-[2rem]">
                  {metricas.denunciasNaoResolvidas}
                </p>
                <span className="shrink-0 pb-0.5 text-[10px] font-semibold text-black 2xl:text-xs">
                  não resolvidas
                </span>
              </div>
            }
          />
        ) : null}
        <CardRelatorios
          loading={loadingMetricas}
          onClick={() => setModalAberto('relatorios')}
        />
      </div>

      <ModalModulo
        aberto={modalAberto === 'exposicao'}
        conteudo={RESUMO_GERAL_MODAIS.exposicao}
        onClose={() => setModalAberto(null)}
      />
      <ModalModulo
        aberto={modalAberto === 'nr1'}
        conteudo={RESUMO_GERAL_MODAIS.nr1}
        semQuestionario={emptyState}
        onClose={() => setModalAberto(null)}
      />
      <ModalModulo
        aberto={modalAberto === 'documentos'}
        conteudo={RESUMO_GERAL_MODAIS.documentos}
        semQuestionario={emptyState}
        onClose={() => setModalAberto(null)}
      />
      <ModalModulo
        aberto={modalAberto === 'insights'}
        conteudo={RESUMO_GERAL_MODAIS.insights}
        semQuestionario={emptyState}
        onClose={() => setModalAberto(null)}
      />
      {acessoDenuncias ? (
        <ModalModulo
          aberto={modalAberto === 'denuncias'}
          conteudo={RESUMO_GERAL_MODAIS.denuncias}
          onClose={() => setModalAberto(null)}
        />
      ) : null}
      <ModalRelatorios
        aberto={modalAberto === 'relatorios'}
        semQuestionario={emptyState}
        onClose={() => setModalAberto(null)}
      />
    </>
  )
}
