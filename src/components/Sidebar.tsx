import { Link, useRouterState } from '@tanstack/react-router'
import {
  LayoutDashboard,
  ImageIcon,
  PlusCircle,
  LogOut,
  Moon,
  Sun,
  Layers,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { removeToken, getStoredUser } from '@/lib/auth'
import { useState, useEffect } from 'react'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/designs', label: 'My Designs', icon: ImageIcon },
  { to: '/designs/new', label: 'Upload Design', icon: PlusCircle },
]

export function Sidebar() {
  const router = useRouterState()
  const pathname = router.location.pathname
  const user = getStoredUser()

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark')
    }
    return false
  })

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('pod_theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('pod_theme', 'light')
    }
  }, [darkMode])

  function handleLogout() {
    removeToken()
    window.location.href = '/login'
  }

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
        <div className="flex size-8 items-center justify-center rounded-lg bg-violet-600">
          <Layers className="size-4 text-white" />
        </div>
        <span className="text-sm font-bold text-slate-900 dark:text-white">POD Publisher</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || (to !== '/dashboard' && pathname.startsWith(to))
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-700">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>

        {user && (
          <div className="mt-1 rounded-lg p-2">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
        >
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
