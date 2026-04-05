import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { Sparkles, Loader2, ArrowLeft } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { UploadZone } from '@/components/UploadZone'
import { useToast } from '@/components/Toast'
import { getAuthHeaders, getToken } from '@/lib/auth'
import { PLATFORMS } from '@/lib/design-types'
import type { Design } from '@/lib/design-types'

export const Route = createFileRoute('/_authenticated/designs/$id')({
  component: EditDesignPage,
})

function EditDesignPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [generatingSeo, setGeneratingSeo] = useState(false)
  const [design, setDesign] = useState<Design | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [platform, setPlatform] = useState('Teepublic')
  const [status, setStatus] = useState<'draft' | 'scheduled'>('draft')
  const [scheduledAt, setScheduledAt] = useState('')
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [seoTags, setSeoTags] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/designs/${id}`, { headers: getAuthHeaders() })
        if (!res.ok) { navigate({ to: '/designs' }); return }
        const d: Design = await res.json()
        setDesign(d)
        setTitle(d.title)
        setDescription(d.description || '')
        setTags(d.tags?.join(', ') || '')
        setPlatform(d.platform || 'Teepublic')
        setStatus(d.status === 'scheduled' ? 'scheduled' : 'draft')
        setScheduledAt(d.scheduledAt ? d.scheduledAt.slice(0, 16) : '')
        setSeoTitle(d.seoTitle || '')
        setSeoDescription(d.seoDescription || '')
        setSeoTags(d.seoTags?.join(', ') || '')
        if (d.imageKey) {
          setPreviewUrl(`/api/images/${d.imageKey.replace('/', '__')}`)
        }
      } finally {
        setFetching(false)
      }
    }
    load()
  }, [id])

  function handleFileSelected(f: File) {
    setFile(f)
    setPreviewUrl(URL.createObjectURL(f))
  }

  async function handleGenerateSeo() {
    if (!title) { showToast('Enter a title first', 'error'); return }
    setGeneratingSeo(true)
    try {
      const res = await fetch('/api/seo/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) { showToast(data.error || 'Failed', 'error'); return }
      setSeoTitle(data.seoTitle || '')
      setSeoDescription(data.seoDescription || '')
      setSeoTags(Array.isArray(data.seoTags) ? data.seoTags.join(', ') : '')
      showToast('SEO content generated!', 'success')
    } catch {
      showToast('SEO generation failed', 'error')
    } finally {
      setGeneratingSeo(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!design) return
    if (status === 'scheduled' && !scheduledAt) {
      showToast('Please set a scheduled date/time', 'error')
      return
    }
    setLoading(true)
    try {
      let imageKey = design.imageKey
      let imageMimeType = design.imageMimeType

      if (file) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('designId', design.id)
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${getToken()}` },
          body: formData,
        })
        if (!uploadRes.ok) {
          showToast('Image upload failed', 'error')
          return
        }
        const up = await uploadRes.json()
        imageKey = up.imageKey
        imageMimeType = up.imageMimeType
      }

      const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean)
      const seoTagList = seoTags.split(',').map((t) => t.trim()).filter(Boolean)

      const res = await fetch(`/api/designs/${design.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          title,
          description,
          tags: tagList,
          platform,
          status,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
          imageKey,
          imageMimeType,
          seoTitle: seoTitle || undefined,
          seoDescription: seoDescription || undefined,
          seoTags: seoTagList.length ? seoTagList : undefined,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        showToast(err.error || 'Update failed', 'error')
        return
      }
      showToast('Design updated!', 'success')
      navigate({ to: '/designs' })
    } catch {
      showToast('An error occurred', 'error')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500'
  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300'
  const sectionClass = 'rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900'

  if (fetching) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Loader2 className="size-6 animate-spin text-violet-600" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/designs" className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Edit Design</h1>
          <p className="text-sm text-slate-500">{design?.title}</p>
        </div>
      </div>

      {/* Logs */}
      {design?.logs && design.logs.length > 0 && (
        <div className={`${sectionClass} mb-5`}>
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Activity Log</h2>
          <div className="space-y-1.5 max-h-32 overflow-y-auto">
            {[...design.logs].reverse().map((log, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <span className={`mt-0.5 size-1.5 rounded-full shrink-0 ${log.level === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                <span className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                <span className={log.level === 'error' ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className={sectionClass}>
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Design Image</h2>
          <UploadZone
            onFileSelected={handleFileSelected}
            previewUrl={previewUrl}
            onClear={() => { setFile(null); setPreviewUrl(design?.imageKey ? `/api/images/${design.imageKey.replace('/', '__')}` : undefined) }}
          />
        </div>

        <div className={sectionClass}>
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Design Details</h2>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Title *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sunset Mountain Tee" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." rows={3} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tags (comma-separated)</label>
              <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="nature, art, design" className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Platform</label>
                <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={inputClass}>
                  {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'scheduled')} className={inputClass}>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Schedule</option>
                </select>
              </div>
            </div>
            {status === 'scheduled' && (
              <div>
                <label className={labelClass}>Scheduled Date & Time *</label>
                <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className={inputClass} />
              </div>
            )}
          </div>
        </div>

        <div className={sectionClass}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">SEO Optimization</h2>
            <button
              type="button"
              onClick={handleGenerateSeo}
              disabled={generatingSeo || !title}
              className="flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50 dark:bg-violet-900/30 dark:text-violet-400"
            >
              {generatingSeo ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
              {generatingSeo ? 'Generating…' : 'Regenerate SEO'}
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>SEO Title</label>
              <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="Optimized title" maxLength={60} className={inputClass} />
              <p className="mt-1 text-right text-xs text-slate-400">{seoTitle.length}/60</p>
            </div>
            <div>
              <label className={labelClass}>SEO Description</label>
              <textarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="Compelling description..." rows={3} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>SEO Tags</label>
              <textarea value={seoTags} onChange={(e) => setSeoTags(e.target.value)} placeholder="tag1, tag2..." rows={2} className={inputClass} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link to="/designs" className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
