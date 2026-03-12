import Sidebar from '@/app/components/layout/sideBar'
import Appbar from '@/app/components/layout/appBar'

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen">

      <Sidebar />

      <div className="flex flex-col flex-1">

        <main className="flex-1 bg-gray-50">
          {children}
        </main>

      </div>

    </div>
  )
}