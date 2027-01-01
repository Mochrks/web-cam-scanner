import fs from 'fs/promises'
import path from 'path'
import { UPLOADS_DIR } from './security'

const TTL_MS = 2 * 60 * 60 * 1000 // 2 hours
const CLEANUP_THROTTLE_MS = 15 * 60 * 1000 // run at most once every 15 min

let lastCleanupAt = 0

export async function maybeCleanupUploads(): Promise<void> {
  const now = Date.now()
  if (now - lastCleanupAt < CLEANUP_THROTTLE_MS) return
  lastCleanupAt = now

  try {
    const entries = await fs.readdir(UPLOADS_DIR, { withFileTypes: true })
    await Promise.all(
      entries
        .filter((e) => e.isFile() && e.name.endsWith('.png'))
        .map(async (entry) => {
          const full = path.join(UPLOADS_DIR, entry.name)
          try {
            const stat = await fs.stat(full)
            if (now - stat.mtimeMs > TTL_MS) {
              await fs.unlink(full)
            }
          } catch {
            // ignore concurrent delete
          }
        })
    )
  } catch {
    // uploads dir may not exist yet
  }
}
