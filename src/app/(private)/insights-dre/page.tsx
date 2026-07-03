'use client'

import { useCallback, useEffect, useState } from 'react'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import type { ImpactoFinanceiroData } from '@/types/api/impacto-financeiro'
import { DRE_CORES, type InsightsDreAbaId } from './constants'
import DocumentosTrabalhistasTab from './DocumentosTrabalhistasTab'
import InsightsDreEmBreve from './InsightsDreEmBreve'
import MenuInsightsDre from './MenuInsightsDre'
import TransparenciaSalarialTab from './TransparenciaSalarialTab'
import VisaoGeralTab from './VisaoGeralTab'
import { extrairData } from '@/utils/extrairData'

export default function InsightsDrePage() {
  const [abaAtiva, setAbaAtiva] = useState<InsightsDreAbaId>('visao-geral')
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [dados, setDados] = useState<ImpactoFinanceiroData | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    setErro(null)
    try {
      const raw = await nextClient<ImpactoFinanceiroData | { data: ImpactoFinanceiroData }>(
        '/api/empresa/impacto-financeiro',
      )
      setDados(extrairData(raw))
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar os insights DRE'))
      setDados(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-white">
        <AppLoading />
      </div>
    )
  }

  if (erro) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-center text-sm text-red-600">{erro}</p>
        <Button text="Tentar novamente" onClick={carregar} />
      </div>
    )
  }

  if (!dados) return null

  if (
    dados.estado === 'ok' ||
    dados.estado === 'sem_headcount' ||
    dados.estado === 'sem_questionario_finalizado' ||
    dados.estado === 'sem_laudo'
  ) {
    const isEmBreve = abaAtiva === 'insights-riscos'

    if (isEmBreve) {
      return (
        <div
          className="min-h-[calc(100dvh-4rem)] px-5 pb-16 pt-8"
          style={{ backgroundColor: DRE_CORES.heroBg }}
        >
          <div className="mx-auto max-w-6xl">
            <MenuInsightsDre ativa={abaAtiva} onChange={setAbaAtiva} />
            <InsightsDreEmBreve />
          </div>
        </div>
      )
    }

    return (
      <div className="bg-white">
        {abaAtiva === 'visao-geral' ? (
          <VisaoGeralTab data={dados} abaAtiva={abaAtiva} onAbaChange={setAbaAtiva} />
        ) : abaAtiva === 'documentos-trabalhistas' ? (
          <DocumentosTrabalhistasTab abaAtiva={abaAtiva} onAbaChange={setAbaAtiva} />
        ) : (
          <TransparenciaSalarialTab abaAtiva={abaAtiva} onAbaChange={setAbaAtiva} />
        )}
      </div>
    )
  }

  return null
}
