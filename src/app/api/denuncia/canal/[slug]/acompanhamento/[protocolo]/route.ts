import {
  PROTOCOLO_RE,
  proxyPublico,
  protocoloInvalido,
  SLUG_CANAL_RE,
  slugInvalido,
} from '@/app/api/denuncia/_lib'

type Contexto = { params: Promise<{ slug: string; protocolo: string }> }

export async function GET(_request: Request, context: Contexto) {
  const { slug: slugBruto, protocolo: protocoloBruto } = await context.params
  const slug = (slugBruto ?? '').trim().toLowerCase()
  const protocolo = (protocoloBruto ?? '').trim()
  if (!SLUG_CANAL_RE.test(slug)) return slugInvalido()
  if (!PROTOCOLO_RE.test(protocolo)) return protocoloInvalido()

  return proxyPublico(
    `/denuncia/canal/${encodeURIComponent(slug)}/acompanhamento/${encodeURIComponent(protocolo)}`,
    { method: 'GET' },
  )
}
