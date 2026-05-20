import { cookies } from 'next/headers'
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

  return <PrivateAreaShell isAdmin={isAdmin}>{children}</PrivateAreaShell>
}