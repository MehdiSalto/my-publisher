import { getStore } from '@netlify/blobs'
import { v4 as uuidv4 } from 'uuid'
export { PLATFORMS } from '@/lib/design-types'
export type { Platform, DesignStatus, DesignLog, Design } from '@/lib/design-types'
import type { Design } from '@/lib/design-types'

function designsStore() {
  return getStore({ name: 'designs', consistency: 'strong' })
}

function imagesStore() {
  return getStore('images')
}

function queueStore() {
  return getStore({ name: 'publish-queue', consistency: 'strong' })
}

export async function getDesign(
  userId: string,
  designId: string
): Promise<Design | null> {
  const store = designsStore()
  return store.get(`${userId}/${designId}`, { type: 'json' }) as Promise<Design | null>
}

export async function listDesigns(userId: string): Promise<Design[]> {
  const store = designsStore()
  const { blobs } = await store.list({ prefix: `${userId}/` })
  const designs = await Promise.all(
    blobs.map((b) => store.get(b.key, { type: 'json' }))
  )
  return (designs.filter(Boolean) as Design[]).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function createDesign(
  userId: string,
  data: Partial<Omit<Design, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'logs'>>
): Promise<Design> {
  const id = uuidv4()
  const now = new Date().toISOString()
  const design: Design = {
    id,
    userId,
    title: data.title || 'Untitled',
    description: data.description || '',
    tags: data.tags || [],
    platform: data.platform || 'Other',
    status: data.status || 'draft',
    scheduledAt: data.scheduledAt,
    imageKey: data.imageKey,
    imageMimeType: data.imageMimeType,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
    seoTags: data.seoTags,
    createdAt: now,
    updatedAt: now,
    logs: [{ timestamp: now, message: 'Design created', level: 'info' }],
  }
  await designsStore().setJSON(`${userId}/${id}`, design)
  if (design.status === 'scheduled' && design.scheduledAt) {
    await scheduleDesign(design)
  }
  return design
}

export async function updateDesign(
  userId: string,
  designId: string,
  data: Partial<Design>
): Promise<Design | null> {
  const existing = await getDesign(userId, designId)
  if (!existing) return null
  const now = new Date().toISOString()
  const updated: Design = {
    ...existing,
    ...data,
    id: existing.id,
    userId: existing.userId,
    createdAt: existing.createdAt,
    updatedAt: now,
    logs: existing.logs,
  }
  if (data.status === 'scheduled' && data.scheduledAt && existing.status !== 'scheduled') {
    updated.logs = [
      ...updated.logs,
      { timestamp: now, message: `Scheduled for ${data.scheduledAt}`, level: 'info' },
    ]
    await scheduleDesign(updated)
  }
  await designsStore().setJSON(`${userId}/${designId}`, updated)
  return updated
}

export async function deleteDesign(
  userId: string,
  designId: string
): Promise<void> {
  await designsStore().delete(`${userId}/${designId}`)
  await imagesStore().delete(`${userId}/${designId}`)
  // Remove from queue if scheduled
  const { blobs } = await queueStore().list({ prefix: '' })
  for (const b of blobs) {
    if (b.key.includes(`${userId}:${designId}`)) {
      await queueStore().delete(b.key)
    }
  }
}

export async function storeImage(
  userId: string,
  designId: string,
  buffer: ArrayBuffer,
  mimeType: string
): Promise<void> {
  await imagesStore().set(`${userId}/${designId}`, buffer, {
    metadata: { mimeType },
  })
}

export async function getImage(
  userId: string,
  designId: string
): Promise<{ data: ArrayBuffer; mimeType: string } | null> {
  const result = await imagesStore().getWithMetadata(`${userId}/${designId}`, {
    type: 'arrayBuffer',
  })
  if (!result) return null
  return {
    data: result.data as ArrayBuffer,
    mimeType: (result.metadata?.mimeType as string) || 'image/png',
  }
}

async function scheduleDesign(design: Design): Promise<void> {
  if (!design.scheduledAt) return
  const key = `${design.scheduledAt}:${design.userId}:${design.id}`
  await queueStore().setJSON(key, {
    userId: design.userId,
    designId: design.id,
    scheduledAt: design.scheduledAt,
  })
}

export async function processScheduledDesigns(): Promise<{
  processed: number
  errors: number
}> {
  const store = queueStore()
  const { blobs } = await store.list()
  const now = new Date().toISOString()
  let processed = 0
  let errors = 0

  for (const blob of blobs) {
    // Key format: scheduledAt:userId:designId
    const [scheduledAt, userId, designId] = blob.key.split(':')
    if (!scheduledAt || scheduledAt > now) continue

    try {
      const design = await getDesign(userId, designId)
      if (!design || design.status !== 'scheduled') {
        await store.delete(blob.key)
        continue
      }
      const publishedAt = new Date().toISOString()
      await updateDesign(userId, designId, {
        status: 'published',
        publishedAt,
        logs: [
          ...design.logs,
          { timestamp: publishedAt, message: 'Published successfully', level: 'info' },
        ],
      })
      await store.delete(blob.key)
      processed++
    } catch (err) {
      console.error(`Failed to publish design ${designId}:`, err)
      errors++
      try {
        const design = await getDesign(userId, designId)
        if (design) {
          const ts = new Date().toISOString()
          await updateDesign(userId, designId, {
            status: 'failed',
            logs: [
              ...design.logs,
              { timestamp: ts, message: `Publish failed: ${err}`, level: 'error' },
            ],
          })
        }
        await store.delete(blob.key)
      } catch {
        // ignore secondary errors
      }
    }
  }
  return { processed, errors }
}
