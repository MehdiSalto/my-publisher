import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Clock, CheckCircle, Layers, RefreshCw } from 'lucide-react'
import { StatsCard } from '@/components/StatsCard'
import { DesignTable } from '@/components/DesignTable'
import { useToast } from '@/components/Toast'
import { getAuthHeaders } from '@/lib/auth'
import type { Design } from '@/lib/design-types'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { showToast } = useToast()
  const [designs, setDesigns] = useState<Design[]>([])
  const [loading, setLoading] = useState(true)
  const [triggering, setTriggering] = useState(false)

  async function loadDesigns() {
    setLoading(true)
    try {
      const res = await fetch('/api/designs', { headers: getAuthHeaders() })
      if (res.ok) setDesigns(await res.json())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadDesigns() }, [])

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
      showToast('Failed to delete design', 'error')
    }
  }

  async function handleTriggerPublish() {
    setTriggering(true)
    try {
      const res = await fetch('/api/publish/trigger', {
        method: 'POST',
        headers: getAuthHeaders(),
      })
      const data = await res.json()
      showToast(data.message || 'Publish triggered', 'success')
      await loadDesigns()
    } catch {
      showToast('Failed to trigger publish', 'error')
    } finally {
      setTriggering(false)
    }
  }

  const total = designs.length
  const scheduled = designs.filter((d) => d.status === 'scheduled').length
  const published = designs.filter((d) => d.status === 'published').length
  const recent = designs.slice(0, 5)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of your POD publishing activity</p>
        </div>
        <button
          onClick={handleTriggerPublish}
          disabled={triggering}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw className={`size-4 ${triggering ? 'animate-spin' : ''}`} />
          Process Queue
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          label="Total Designs"
          value={total}
          icon={Layers}
          color="violet"
          loading={loading}
        />
        <StatsCard
          label="Scheduled"
          value={scheduled}
          icon={Clock}
          color="amber"
          loading={loading}
        />
        <StatsCard
          label="Published"
          value={published}
          icon={CheckCircle}
          color="emerald"
          loading={loading}
        />
      </div>

      {/* Recent designs */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Designs</h2>
        </div>
        <DesignTable designs={recent} onDelete={handleDelete} loading={loading} />
      </div>
    </div>
  )
}
