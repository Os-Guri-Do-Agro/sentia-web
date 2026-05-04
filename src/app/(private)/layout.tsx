import Appbar from '@/app/components/layout/appBar'
import PrivateRoleGuard from '@/app/components/auth/privateRoleGuard'
import Sidebar from '@/app/components/layout/sideBar'

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen overflow-hidden">
      <PrivateRoleGuard />
      <Sidebar />
      <div className="ml-64 flex h-full min-h-0 flex-col">
        <Appbar />
        <main className="min-h-0 flex-1 overflow-y-auto bg-white">
          {children}
        </main>
      </div>
    </div>
  )
}