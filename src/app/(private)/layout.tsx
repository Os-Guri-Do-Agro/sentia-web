import { cookies } from 'next/headers'
import { podeAcessarCanalDenuncias } from '@/app/service/acessoCanalDenuncias'
import { isAdminToken } from '@/app/service/auth'
import PrivateAreaShell from './privateAreaShell'

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const isAdmin = isAdminToken(token)
  const acessoCanalDenuncias = podeAcessarCanalDenuncias(
    token,
    cookieStore.get('acessoCanalDenuncias')?.value,
  )

  return (
    <PrivateAreaShell isAdmin={isAdmin} acessoCanalDenuncias={acessoCanalDenuncias}>
      {children}
    </PrivateAreaShell>
  )
}