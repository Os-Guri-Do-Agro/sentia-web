'use client'

import { useEffect } from 'react'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { nextClient } from '@/app/service/nextClient'
import {
  jaRegistradoUsoPlataformaNaSessao,
  limparRegistroUsoPlataformaSessao,
  marcarUsoPlataformaNaSessao,
  readCookieToken,
} from '@/app/service/usoPlataformaSessaoCache'
import type { UsoPlataformaFeatureFront } from '@/types/api/uso-plataforma'

export { limparRegistroUsoPlataformaSessao } from '@/app/service/usoPlataformaSessaoCache'

function podeRegistrarUsoPlataforma(): boolean {
  const claims = getUserClaimsFromToken(readCookieToken())
  if (claims.role !== 'ADMIN') return false
  return Boolean(claims.empresaId?.trim() || claims.centroCustoId?.trim())
}

type RegistrarUsoPlataformaOptions = {
  /** Navegação: no máximo 1 POST por feature por aba/sessão (sobrevive a F5). */
  umaVezPorSessao?: boolean
}

/** Registra acesso à feature; falha silenciosa (não bloqueia UX). */
export async function registrarUsoPlataforma(
  feature: UsoPlataformaFeatureFront,
  opts?: RegistrarUsoPlataformaOptions,
): Promise<void> {
  if (!podeRegistrarUsoPlataforma()) return

  if (opts?.umaVezPorSessao) {
    if (jaRegistradoUsoPlataformaNaSessao(feature)) return
    marcarUsoPlataformaNaSessao(feature)
  }

  try {
    await nextClient('/api/uso-plataforma/eventos', {
      method: 'POST',
      body: JSON.stringify({ feature }),
    })
  } catch {
    // analytics não deve atrapalhar navegação
  }
}

/** Dispara +1 ao montar a rota/tab — deduplicado por sessão da aba. */
export function useRegistrarUsoPlataformaMount(feature: UsoPlataformaFeatureFront): void {
  useEffect(() => {
    void registrarUsoPlataforma(feature, { umaVezPorSessao: true })
  }, [feature])
}

export function registrarCtaNovoQuestionario(): void {
  void registrarUsoPlataforma('CTA_NOVO_QUESTIONARIO')
}

export function registrarCtaAnexarDocumentos(): void {
  void registrarUsoPlataforma('CTA_ANEXAR_DOCUMENTOS')
}
