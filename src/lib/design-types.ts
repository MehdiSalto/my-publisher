export const PLATFORMS = [
  'Teepublic',
  'Redbubble',
  'Merch by Amazon',
  'Society6',
  'Printful',
  'Printify',
  'Zazzle',
  'Other',
] as const

export type Platform = (typeof PLATFORMS)[number]
export type DesignStatus = 'draft' | 'scheduled' | 'published' | 'failed'

export interface DesignLog {
  timestamp: string
  message: string
  level: 'info' | 'error'
}

export interface Design {
  id: string
  userId: string
  title: string
  description: string
  tags: string[]
  platform: string
  status: DesignStatus
  imageUrl?: string
  scheduledAt?: string
  publishedAt?: string
  logs: DesignLog[]
  createdAt: string
  updatedAt: string
}
