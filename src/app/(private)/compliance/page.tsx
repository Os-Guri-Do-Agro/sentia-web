'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import AppLoading from '@/app/components/ui/appLoading'
import Button from '@/app/components/ui/appButton'
import { nextClient } from '@/app/service/nextClient'
import { extrairMensagemErro } from '@/app/service/error'
import type { ImpactoFinanceiroData } from '@/types/api/impacto-financeiro'
import { isInsightsDreAbaId, type InsightsDreAbaId } from './constants'
import DocumentosTrabalhistasTab from './DocumentosTrabalhistasTab'
import InsightsRiscosTab from './InsightsRiscosTab'
import TransparenciaSalarialTab from './TransparenciaSalarialTab'
import VisaoGeralTab from './VisaoGeralTab'
import { extrairData } from '@/utils/extrairData'

function InsightsDrePageInner() {
  const searchParams = useSearchParams()
  const abaParam = searchParams.get('aba')
  const abaAtiva: InsightsDreAbaId = isInsightsDreAbaId(abaParam) ? abaParam : 'visao-geral'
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
    return (
      <div className="bg-white">
        {abaAtiva === 'visao-geral' ? (
          <VisaoGeralTab data={dados} abaAtiva={abaAtiva} />
        ) : abaAtiva === 'documentos-trabalhistas' ? (
          <DocumentosTrabalhistasTab abaAtiva={abaAtiva} />
        ) : abaAtiva === 'transparencia-salarial' ? (
          <TransparenciaSalarialTab abaAtiva={abaAtiva} />
        ) : (
          <InsightsRiscosTab abaAtiva={abaAtiva} />
        )}
      </div>
    )
  }

  return null
}

export default function InsightsDrePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-white">
          <AppLoading />
        </div>
      }
    >
      <InsightsDrePageInner />
    </Suspense>
  )
}
