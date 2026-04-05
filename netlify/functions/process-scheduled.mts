import type { Config } from '@netlify/functions'
import { processScheduledDesigns } from '../../src/server/designs.server'

export default async function handler() {
  console.log('[scheduler] Processing scheduled designs...')
  try {
    const result = await processScheduledDesigns()
    console.log(`[scheduler] Done: ${result.processed} published, ${result.errors} errors`)
  } catch (err) {
    console.error('[scheduler] Error:', err)
  }
}

export const config: Config = {
  schedule: '*/5 * * * *',
}
