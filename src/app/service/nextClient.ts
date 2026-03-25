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
    const body = await res.text().catch(() => '')
    throw new Error(`[${res.status}] ${res.url} — ${body}`)
  }

  return res.json() as Promise<T>
}
