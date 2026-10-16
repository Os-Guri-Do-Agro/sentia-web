import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { podeAcessarCanalDenuncias } from '@/app/service/acessoCanalDenuncias'

export async function exigirAcessoCanalDenuncias() {
  const cookieStore = await cookies()
  const liberado = podeAcessarCanalDenuncias(
    cookieStore.get('token')?.value,
    cookieStore.get('acessoCanalDenuncias')?.value,
  )
  if (!liberado) redirect('/forbidden')
}
