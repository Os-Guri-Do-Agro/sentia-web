import { limparRegistroUsoPlataformaSessao } from '@/app/service/usoPlataformaSessaoCache'

export class NextClientError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'NextClientError'
    this.status = status
  }
}

export async function nextClient<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (typeof window === 'undefined') {
    throw new Error('nextClient só pode ser usado no browser')
  }

  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData

  const res = await fetch(path, {
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...init.headers,
    },
    cache: 'no-store',
  })

  if (!res.ok) {
    if (res.status === 401) {
      limparRegistroUsoPlataformaSessao()
    }

    const text = await res.text().catch(() => '')
    let message = text
    try {
      const parsed = JSON.parse(text) as { message?: unknown; error?: unknown }
      const fromApi =
        typeof parsed.message === 'string' && parsed.message.trim()
          ? parsed.message.trim()
          : typeof parsed.error === 'string' && parsed.error.trim()
            ? parsed.error.trim()
            : ''
      message = fromApi || (text.trim() ? text.trim() : `Erro ${res.status}`)
    } catch {
      message = text.trim() ? text.trim() : `Erro ${res.status}`
    }
    if (res.status === 401 && !message) {
      throw new NextClientError('Sessao expirada. Faca login novamente.', 401)
    }
    if (res.status === 403 && !message) {
      throw new NextClientError('Voce nao tem permissao para esta acao.', 403)
    }
    throw new NextClientError(message, res.status)
  }

  return res.json() as Promise<T>
}
