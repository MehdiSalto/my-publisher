import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useRef } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { UploadZone } from '@/components/UploadZone'
import { useToast } from '@/components/Toast'
import { getAuthHeaders, getToken } from '@/lib/auth'
import { PLATFORMS } from '@/lib/design-types'
import { v4 as uuidv4 } from 'uuid'

export const Route = createFileRoute('/_authenticated/designs/new')({
  component: NewDesignPage,
})

function NewDesignPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [generatingSeo, setGeneratingSeo] = useState(false)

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

  const designIdRef = useRef(uuidv4())

  function handleFileSelected(f: File) {
    setFile(f)
    setPreviewUrl(URL.createObjectURL(f))
  }

  function clearFile() {
    setFile(null)
    setPreviewUrl(undefined)
    designIdRef.current = uuidv4()
  }

  async function handleGenerateSeo() {
    if (!title) {
      showToast('Enter a title first', 'error')
      return
    }
    setGeneratingSeo(true)
    try {
      const res = await fetch('/api/seo/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.error || 'SEO generation failed', 'error')
        return
      }
      setSeoTitle(data.seoTitle || '')
      setSeoDescription(data.seoDescription || '')
      setSeoTags(Array.isArray(data.seoTags) ? data.seoTags.join(', ') : '')
      showToast('SEO content generated!', 'success')
    } catch {
      showToast('Failed to generate SEO', 'error')
    } finally {
      setGeneratingSeo(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title) {
      showToast('Title is required', 'error')
      return
    }
    if (status === 'scheduled' && !scheduledAt) {
      showToast('Please set a scheduled date/time', 'error')
      return
    }

    setLoading(true)
    try {
      const designId = designIdRef.current
      let imageKey: string | undefined
      let imageMimeType: string | undefined

      // Upload image first if provided
      if (file) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('designId', designId)
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${getToken()}` },
          body: formData,
        })
        if (!uploadRes.ok) {
          const err = await uploadRes.json()
          showToast(err.error || 'Image upload failed', 'error')
          return
        }
        const uploadData = await uploadRes.json()
        imageKey = uploadData.imageKey
        imageMimeType = uploadData.imageMimeType
      }

      const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean)
      const seoTagList = seoTags.split(',').map((t) => t.trim()).filter(Boolean)

      const res = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          id: designId,
          title,
          description,
          tags: tagList,
          platform,
          status,
          scheduledAt: scheduledAt || undefined,
          imageKey,
          imageMimeType,
          seoTitle: seoTitle || undefined,
          seoDescription: seoDescription || undefined,
          seoTags: seoTagList.length ? seoTagList : undefined,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        showToast(err.error || 'Failed to save design', 'error')
        return
      }

      showToast('Design saved!', 'success')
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

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Upload New Design</h1>
        <p className="text-sm text-slate-500">Add a design with details and schedule it for publishing</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Image upload */}
        <div className={sectionClass}>
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Design Image</h2>
          <UploadZone
            onFileSelected={handleFileSelected}
            previewUrl={previewUrl}
            onClear={clearFile}
            disabled={loading}
          />
        </div>

        {/* Basic info */}
        <div className={sectionClass}>
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Design Details</h2>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sunset Mountain Tee"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A beautiful sunset over the mountains..."
                rows={3}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tags (comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="nature, mountains, sunset, hiking"
                className={inputClass}
              />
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
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'draft' | 'scheduled')}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Schedule</option>
                </select>
              </div>
            </div>
            {status === 'scheduled' && (
              <div>
                <label className={labelClass}>Scheduled Date & Time *</label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  className={inputClass}
                />
              </div>
            )}
          </div>
        </div>

        {/* SEO section */}
        <div className={sectionClass}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">SEO Optimization</h2>
            <button
              type="button"
              onClick={handleGenerateSeo}
              disabled={generatingSeo || !title}
              className="flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50 dark:bg-violet-900/30 dark:text-violet-400"
            >
              {generatingSeo ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Sparkles className="size-3.5" />
              )}
              {generatingSeo ? 'Generating…' : 'Auto-Generate SEO'}
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Optimized title for search engines"
                maxLength={60}
                className={inputClass}
              />
              <p className="mt-1 text-right text-xs text-slate-400">{seoTitle.length}/60</p>
            </div>
            <div>
              <label className={labelClass}>SEO Description</label>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Compelling description for search results..."
                rows={3}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>SEO Tags (comma-separated)</label>
              <textarea
                value={seoTags}
                onChange={(e) => setSeoTags(e.target.value)}
                placeholder="tag1, tag2, tag3..."
                rows={2}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                {seoTags ? seoTags.split(',').filter((t) => t.trim()).length : 0} tags
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate({ to: '/designs' })}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? 'Saving…' : status === 'scheduled' ? 'Schedule Design' : 'Save as Draft'}
          </button>
        </div>
      </form>
    </div>
  )
}
