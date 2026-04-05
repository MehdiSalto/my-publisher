import { cn } from '@/lib/cn'
import type { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  color: 'violet' | 'emerald' | 'amber' | 'blue'
  loading?: boolean
}

const colorMap = {
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
}

export function StatsCard({ label, value, icon: Icon, color, loading }: StatsCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          {loading ? (
            <div className="mt-1 h-7 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          )}
        </div>
        <div className={cn('flex size-11 items-center justify-center rounded-xl', colorMap[color])}>
          <Icon className="size-5" />
        </div>
      </div>
    </div>
  )
}
