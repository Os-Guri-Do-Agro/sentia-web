'use client'

import { useEffect } from 'react'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { nextClient } from '@/app/service/nextClient'
import type { UsoPlataformaFeatureFront } from '@/types/api/uso-plataforma'

function readCookieToken(): string | null {
  if (typeof document === 'undefined') return null
  const prefix = 'token='
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim()
    if (!trimmed.startsWith(prefix)) continue
    const raw = trimmed.slice(prefix.length)
    if (!raw) return null
    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  }
  return null
}

function podeRegistrarUsoPlataforma(): boolean {
  const claims = getUserClaimsFromToken(readCookieToken())
  if (claims.role !== 'ADMIN') return false
  return Boolean(claims.empresaId?.trim() || claims.centroCustoId?.trim())
}

/** Registra acesso à feature; falha silenciosa (não bloqueia UX). */
export async function registrarUsoPlataforma(feature: UsoPlataformaFeatureFront): Promise<void> {
  if (!podeRegistrarUsoPlataforma()) return
  try {
    await nextClient('/api/uso-plataforma/eventos', {
      method: 'POST',
      body: JSON.stringify({ feature }),
    })
  } catch {
    // analytics não deve atrapalhar navegação
  }
}

/** Dispara +1 ao montar a rota/tab (seção 5 do handoff). */
export function useRegistrarUsoPlataformaMount(feature: UsoPlataformaFeatureFront): void {
  useEffect(() => {
    void registrarUsoPlataforma(feature)
  }, [feature])
}

export function registrarCtaNovoQuestionario(): void {
  void registrarUsoPlataforma('CTA_NOVO_QUESTIONARIO')
}

export function registrarCtaAnexarDocumentos(): void {
  void registrarUsoPlataforma('CTA_ANEXAR_DOCUMENTOS')
}
