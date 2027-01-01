import fs from 'fs/promises'
import { UPLOADS_DIR, resolveUploadPath } from './security'

// shortcut: Local FS adapter for local/VPS/Docker; swap to R2/S3/Supabase adapter for serverless production
export async function ensureUploadsDir(): Promise<void> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true })
}

export function getUploadFilePath(filename: string): string {
  return resolveUploadPath(filename)
}

export async function uploadFileExists(filename: string): Promise<boolean> {
  try {
    await fs.access(resolveUploadPath(filename))
    return true
  } catch {
    return false
  }
}

export async function copyUploadFile(srcName: string, destName: string): Promise<void> {
  await fs.copyFile(resolveUploadPath(srcName), resolveUploadPath(destName))
}

export async function deleteUploadFile(filename: string): Promise<void> {
  try {
    await fs.unlink(resolveUploadPath(filename))
  } catch {
    // already absent
  }
}
