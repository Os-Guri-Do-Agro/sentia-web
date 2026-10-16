import { api, normalizeApiError } from '@/app/service/api'
import { NextResponse } from 'next/server'

export const SLUG_CANAL_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const PROTOCOLO_RE = /^[A-Za-z0-9-]{4,40}$/

type ErrorBody = {
  message?: unknown
  error?: unknown
  statusCode?: number
  [key: string]: unknown
}

function achatarMensagem(body: ErrorBody): ErrorBody {
  if (!Array.isArray(body.message)) return body
  const partes = body.message.filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0,
  )
  return { ...body, message: partes.join(' ') }
}

export function slugInvalido() {
  return NextResponse.json(
    { statusCode: 400, message: 'Canal de denúncias não encontrado', error: 'Bad Request' },
    { status: 400 },
  )
}

export async function proxyPublico(path: string, init: RequestInit = { method: 'GET' }) {
  try {
    const data = await api(path, init, { auth: false })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(achatarMensagem(body), { status })
  }
}

export function protocoloInvalido() {
  return NextResponse.json(
    { statusCode: 400, message: 'Número de protocolo inválido', error: 'Bad Request' },
    { status: 400 },
  )
}

export const ID_PAINEL_RE = /^[A-Za-z0-9-]{8,80}$/

export function idPainelInvalido() {
  return NextResponse.json(
    { statusCode: 400, message: 'Denúncia inválida', error: 'Bad Request' },
    { status: 400 },
  )
}

export async function proxyPainel(path: string, init: RequestInit = { method: 'GET' }) {
  try {
    const data = await api(path, { cache: 'no-store', ...init })
    return NextResponse.json(data)
  } catch (error) {
    const { status, body } = normalizeApiError(error)
    return NextResponse.json(achatarMensagem(body), { status })
  }
}
