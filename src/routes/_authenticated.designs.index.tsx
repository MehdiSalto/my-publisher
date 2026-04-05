import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { PlusCircle } from 'lucide-react'
import { DesignTable } from '@/components/DesignTable'
import { useToast } from '@/components/Toast'
import { getAuthHeaders } from '@/lib/auth'
import { PLATFORMS } from '@/lib/design-types'
import type { Design } from '@/lib/design-types'

export const Route = createFileRoute('/_authenticated/designs/')({
  component: DesignsPage,
})

function DesignsPage() {
  const { showToast } = useToast()
  const [designs, setDesigns] = useState<Design[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [platformFilter, setPlatformFilter] = useState('')

  async function loadDesigns() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.set('status', statusFilter)
      if (platformFilter) params.set('platform', platformFilter)
      const res = await fetch(`/api/designs?${params}`, { headers: getAuthHeaders() })
      if (res.ok) setDesigns(await res.json())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadDesigns() }, [statusFilter, platformFilter])

  async function handleDelete(id: string) {
    if (!confirm('Delete this design?')) return
    const res = await fetch(`/api/designs/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })
    if (res.ok) {
      setDesigns((prev) => prev.filter((d) => d.id !== id))
      showToast('Design deleted', 'success')
    } else {
      showToast('Failed to delete', 'error')
    }
  }

  const selectClass =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-violet-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">My Designs</h1>
          <p className="text-sm text-slate-500">{designs.length} design{designs.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          to="/designs/new"
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <PlusCircle className="size-4" />
          Upload Design
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="published">Published</option>
          <option value="failed">Failed</option>
        </select>
        <select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)} className={selectClass}>
          <option value="">All Platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        {(statusFilter || platformFilter) && (
          <button
            onClick={() => { setStatusFilter(''); setPlatformFilter('') }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Clear filters
          </button>
        )}
      </div>

      <DesignTable designs={designs} onDelete={handleDelete} loading={loading} />
    </div>
  )
}
