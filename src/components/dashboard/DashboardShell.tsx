'use client'

import { useAuth } from '@/hooks/useAuth'
import Sidebar from '@/components/dashboard/Sidebar'
import DashboardContentLoading from '@/components/dashboard/LoadingSkeletons'

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading, logout } = useAuth({ redirectIfEmptyName: true })

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex">
        <aside aria-hidden="true" className="hidden lg:block fixed top-0 right-0 w-64 h-screen bg-white/[0.04] border-l border-white/10 p-6 space-y-6 animate-pulse">
          <div className="h-12 w-32 bg-white/10 rounded" />
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-10 bg-white/5 rounded-xl" />)}
        </aside>
        <main className="flex-1 min-w-0 lg:mr-64 min-h-screen">
          <div className="p-4 pt-16 sm:p-6 lg:p-8 max-w-7xl mx-auto"><DashboardContentLoading /></div>
        </main>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar user={user} onLogout={logout} />

      {/* Main content */}
      <main className="flex-1 lg:mr-64 min-h-screen">
        <div className="p-4 pt-16 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
