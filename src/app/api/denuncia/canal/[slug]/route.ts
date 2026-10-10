import { NextResponse } from 'next/server'
import { proxyPublico, SLUG_CANAL_RE, slugInvalido } from '@/app/api/denuncia/_lib'

type Contexto = { params: Promise<{ slug: string }> }

function slugNormalizado(slug: string) {
  return slug.trim().toLowerCase()
}

export async function GET(_request: Request, context: Contexto) {
  const slug = slugNormalizado((await context.params).slug ?? '')
  if (!SLUG_CANAL_RE.test(slug)) return slugInvalido()
  return proxyPublico(`/denuncia/canal/${encodeURIComponent(slug)}`, { method: 'GET' })
}

export async function POST(request: Request, context: Contexto) {
  const slug = slugNormalizado((await context.params).slug ?? '')
  if (!SLUG_CANAL_RE.test(slug)) return slugInvalido()

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { statusCode: 400, message: 'Envio inválido', error: 'Bad Request' },
      { status: 400 },
    )
  }

  return proxyPublico(`/denuncia/canal/${encodeURIComponent(slug)}`, {
    method: 'POST',
    body: formData,
  })
}
