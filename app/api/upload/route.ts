import { NextResponse } from 'next/server'
import sharp from 'sharp'
import { v4 as uuidv4 } from 'uuid'
import {
  MAX_UPLOAD_BYTES,
  hasValidImageMagicBytes,
} from '@/lib/security'
import { ensureUploadsDir, getUploadFilePath } from '@/lib/storage'
import { maybeCleanupUploads } from '@/lib/cleanup'

sharp.cache(false)

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 10 MB' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    if (!hasValidImageMagicBytes(buffer)) {
      return NextResponse.json(
        { error: 'Unsupported or invalid image file format' },
        { status: 400 }
      )
    }

    await ensureUploadsDir()

    const id = uuidv4()
    const workPath = getUploadFilePath(`${id}.png`)
    const origPath = getUploadFilePath(`orig_${id}.png`)
    const thumbPath = getUploadFilePath(`thumb_${id}.png`)

    // Normalize orientation from EXIF & convert cleanly to PNG
    const normalizedBuffer = await sharp(buffer)
      .rotate()
      .png({ compressionLevel: 6 })
      .toBuffer()

    await Promise.all([
      sharp(normalizedBuffer).toFile(workPath),
      sharp(normalizedBuffer).toFile(origPath),
      sharp(normalizedBuffer)
        .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
        .png({ compressionLevel: 8 })
        .toFile(thumbPath),
    ])

    // Opportunistic TTL cleanup without blocking upload response
    void maybeCleanupUploads()

    return NextResponse.json({ id })
  } catch (error) {
    console.error('Error in upload route:', error)
    return NextResponse.json(
      { error: 'Failed to process uploaded image' },
      { status: 500 }
    )
  }
}
