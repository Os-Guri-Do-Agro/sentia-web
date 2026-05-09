import PrivateAreaShell from './privateAreaShell'

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <PrivateAreaShell>{children}</PrivateAreaShell>
}