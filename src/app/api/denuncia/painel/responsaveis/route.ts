import { proxyPainel } from '@/app/api/denuncia/_lib'

export async function GET() {
  return proxyPainel('/denuncia/painel/responsaveis')
}
