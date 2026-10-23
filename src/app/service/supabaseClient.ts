import { createBrowserClient } from '@supabase/ssr'

type BrowserClient = ReturnType<typeof createBrowserClient>

let client: BrowserClient | undefined

function getSupabaseBrowserClient(): BrowserClient {
  if (client) return client

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables.')
  }

  client = createBrowserClient(supabaseUrl, supabaseAnonKey)
  return client
}

/** Lazy — import seguro no SSR/prerender; só exige env no uso (ex.: OAuth). */
export const supabase = new Proxy({} as BrowserClient, {
  get(_target, prop, receiver) {
    const instance = getSupabaseBrowserClient()
    const value = Reflect.get(instance as object, prop, receiver)
    return typeof value === 'function'
      ? (value as (...args: unknown[]) => unknown).bind(instance)
      : value
  },
})
