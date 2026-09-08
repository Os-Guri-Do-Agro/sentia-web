'use client'

import { useEffect, type ReactNode } from 'react'
import { useQuestionarioPersonalizadoStore } from '@/stores/questionarioPersonalizadoStore'

/** Montagens ativas do layout (Strict Mode / remount). */
let personalizadoActiveMounts = 0
/** Timeout pendente de limpeza ao sair — cancelado se o layout remontar. */
let personalizadoClearTimeoutId: ReturnType<typeof setTimeout> | null = null

/**
 * Mantém rascunho do editor em sessionStorage só para F5 dentro do fluxo personalizado.
 * Ao sair das rotas `/questionnaire/new/personalizado*`, limpa o rascunho (modelos vêm da API).
 */
export default function QuestionarioPersonalizadoLayout({
  children,
}: {
  children: ReactNode
}) {
  const hydrate = useQuestionarioPersonalizadoStore((s) => s.hydrate)
  const limparSessao = useQuestionarioPersonalizadoStore((s) => s.limparSessao)

  useEffect(() => {
    if (personalizadoClearTimeoutId != null) {
      clearTimeout(personalizadoClearTimeoutId)
      personalizadoClearTimeoutId = null
    }

    personalizadoActiveMounts += 1
    hydrate()

    let manterPorReload = false
    const onBeforeUnload = () => {
      manterPorReload = true
    }
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      personalizadoActiveMounts = Math.max(0, personalizadoActiveMounts - 1)

      personalizadoClearTimeoutId = setTimeout(() => {
        personalizadoClearTimeoutId = null
        if (manterPorReload) return
        // Ainda há montagem (Strict Mode remount / navegação interna) → não limpa.
        if (personalizadoActiveMounts > 0) return
        limparSessao()
      }, 0)
    }
  }, [hydrate, limparSessao])

  return children
}
