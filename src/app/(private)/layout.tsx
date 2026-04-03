import Appbar from '@/app/components/layout/appBar'
import Sidebar from '@/app/components/layout/sideBar'

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen overflow-hidden">
      <Sidebar />
      <div className="ml-64 flex h-full min-h-0 flex-col">
        <Appbar />
        <main className="min-h-0 flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  )
}