'use client'

import { useMemo } from 'react'
import { useCookies } from 'react-cookie'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import {
  possessivoEscopo,
  rotuloEscopoPorJwtCentroCustoId,
  type RotuloEscopoOperacional,
} from '@/utils/escopoOperacional'

/** Escopo de copy na Exposição a partir do JWT (perfil empresa vs centro de custo). */
export function useEscopoExposicao(): {
  rotulo: RotuloEscopoOperacional
  possessivo: string
  escopoCentroCusto: boolean
} {
  const [cookies] = useCookies(['token'])
  return useMemo(() => {
    const { centroCustoId } = getUserClaimsFromToken(cookies.token)
    const rotulo = rotuloEscopoPorJwtCentroCustoId(centroCustoId)
    return {
      rotulo,
      possessivo: possessivoEscopo(rotulo),
      escopoCentroCusto: Boolean(centroCustoId?.trim()),
    }
  }, [cookies.token])
}
