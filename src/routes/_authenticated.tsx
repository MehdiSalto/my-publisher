import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'
import { Sidebar } from '@/components/Sidebar'
import { useEffect } from 'react'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('pod_token')
      if (!token) throw redirect({ to: '/login' })
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  // Apply saved theme on mount
  useEffect(() => {
    const theme = localStorage.getItem('pod_theme')
    if (theme === 'dark') document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
