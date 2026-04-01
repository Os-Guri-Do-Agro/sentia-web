export async function nextClient<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (typeof window === 'undefined') {
    throw new Error('nextClient só pode ser usado no browser')
  }

  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
    cache: 'no-store',
  })

  if (!res.ok) {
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
    throw new Error(message)
  }

  return res.json() as Promise<T>
}
