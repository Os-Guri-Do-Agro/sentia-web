import { proxyPublico } from '@/app/api/denuncia/_lib'

export async function GET() {
  return proxyPublico('/denuncia/categorias', { method: 'GET' })
}
