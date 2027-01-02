import os from 'os'
import path from 'path'

// Use writable OS temp dir on serverless platforms (Vercel/AWS Lambda) where /var/task/public is read-only
export const UPLOADS_DIR =
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join(os.tmpdir(), 'camscanner-uploads')
    : path.resolve(process.cwd(), 'public', 'uploads')
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isValidUuid(id: unknown): id is string {
  return typeof id === 'string' && UUID_V4_REGEX.test(id)
}

export function resolveUploadPath(filename: string): string {
  const safeBase = path.basename(filename)
  const fullPath = path.resolve(UPLOADS_DIR, safeBase)
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep) && fullPath !== UPLOADS_DIR) {
    throw new Error('Invalid upload path')
  }
  return fullPath
}

/**
 * Verify common raster image magic bytes (PNG, JPEG, WEBP, GIF, BMP)
 */
export function hasValidImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 12) return false

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true
  }

  // GIF: GIF87a / GIF89a
  if (buffer.subarray(0, 3).toString('ascii') === 'GIF') {
    return true
  }

  // BMP: BM
  if (buffer[0] === 0x42 && buffer[1] === 0x4d) {
    return true
  }

  return false
}
