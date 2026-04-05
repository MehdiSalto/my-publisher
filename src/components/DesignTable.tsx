import { Link } from '@tanstack/react-router'
import { Edit2, Trash2, Clock, CheckCircle, AlertCircle, FileText } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Design } from '@/lib/design-types'

interface DesignTableProps {
  designs: Design[]
  onDelete: (id: string) => void
  loading?: boolean
}

const statusConfig = {
  draft: {
    label: 'Draft',
    icon: FileText,
    className: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  },
  scheduled: {
    label: 'Scheduled',
    icon: Clock,
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  },
  published: {
    label: 'Published',
    icon: CheckCircle,
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  },
  failed: {
    label: 'Failed',
    icon: AlertCircle,
    className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  },
}

function StatusBadge({ status }: { status: Design['status'] }) {
  const cfg = statusConfig[status] || statusConfig.draft
  const Icon = cfg.icon
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', cfg.className)}>
      <Icon className="size-3" />
      {cfg.label}
    </span>
  )
}

function SkeletonRow() {
  return (
    <tr>
      {[1, 2, 3, 4, 5].map((i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        </td>
      ))}
    </tr>
  )
}

export function DesignTable({ designs, onDelete, loading }: DesignTableProps) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-800/50">
            <TableHead />
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
            {[1, 2, 3].map((i) => <SkeletonRow key={i} />)}
          </tbody>
        </table>
      </div>
    )
  }

  if (designs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-16 dark:border-slate-700 dark:bg-slate-800/30">
        <FileText className="size-10 text-slate-400" />
        <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">No designs yet</p>
        <p className="text-xs text-slate-500">Upload your first design to get started</p>
        <Link
          to="/designs/new"
          className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
        >
          Upload Design
        </Link>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
        <thead className="bg-slate-50 dark:bg-slate-800/50">
          <TableHead />
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
          {designs.map((design) => (
            <tr key={design.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {design.imageKey ? (
                    <img
                      src={`/api/images/${design.imageKey.replace('/', '__')}`}
                      alt={design.title}
                      className="size-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex size-10 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-700">
                      <FileText className="size-4 text-slate-500" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">{design.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{design.platform}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={design.status} />
              </td>
              <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                {design.scheduledAt
                  ? new Date(design.scheduledAt).toLocaleString()
                  : '—'}
              </td>
              <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                {new Date(design.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <Link
                    to="/designs/$id"
                    params={{ id: design.id }}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-violet-600 dark:hover:bg-slate-700 dark:hover:text-violet-400"
                  >
                    <Edit2 className="size-4" />
                  </Link>
                  <button
                    onClick={() => onDelete(design.id)}
                    className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TableHead() {
  return (
    <tr>
      {['Design', 'Status', 'Scheduled', 'Created', 'Actions'].map((h) => (
        <th
          key={h}
          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          {h}
        </th>
      ))}
    </tr>
  )
}
