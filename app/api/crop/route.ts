import { NextResponse } from 'next/server'
import sharp from 'sharp'
import { z } from 'zod'
import { isValidUuid } from '@/lib/security'
import {
  copyUploadFile,
  deleteUploadFile,
  getUploadFilePath,
  uploadFileExists,
} from '@/lib/storage'

sharp.cache(false)

const PointSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
})

const CropRequestSchema = z.union([
  z.object({
    id: z.string().refine(isValidUuid, 'Invalid document ID'),
    restore: z.literal(true),
  }),
  z.object({
    id: z.string().refine(isValidUuid, 'Invalid document ID'),
    restore: z.literal(false).optional(),
    points: z.array(PointSchema).length(4),
    rotation: z
      .number()
      .refine((v) => [0, 90, 180, 270].includes(((v % 360) + 360) % 360), {
        message: 'Rotation must be a multiple of 90 degrees',
      }),
  }),
])

export async function POST(request: Request) {
  try {
    const rawBody = await request.json()
    const parsed = CropRequestSchema.safeParse(rawBody)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid crop request', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const data = parsed.data
    const workName = `${data.id}.png`
    const origName = `orig_${data.id}.png`
    const thumbName = `thumb_${data.id}.png`

    if (!(await uploadFileExists(workName))) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Non-destructive Restore Original mode
    if (data.restore) {
      if (!(await uploadFileExists(origName))) {
        return NextResponse.json(
          { error: 'Original backup not found' },
          { status: 404 }
        )
      }
      await copyUploadFile(origName, workName)
      await sharp(getUploadFilePath(workName))
        .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
        .png({ compressionLevel: 8 })
        .toFile(getUploadFilePath(thumbName))

      return NextResponse.json({ success: true, restored: true })
    }

    const inputPath = getUploadFilePath(workName)
    const tempName = `temp_${data.id}.png`
    const tempPath = getUploadFilePath(tempName)
    const thumbPath = getUploadFilePath(thumbName)

    const rotation = ((data.rotation % 360) + 360) % 360
    const metadata = await sharp(inputPath).metadata()

    if (!metadata.width || !metadata.height) {
      return NextResponse.json(
        { error: 'Unable to read image dimensions' },
        { status: 400 }
      )
    }

    const isRotated = rotation === 90 || rotation === 270
    const workingWidth = isRotated ? metadata.height : metadata.width
    const workingHeight = isRotated ? metadata.width : metadata.height

    const actualPoints = data.points.map((p) => ({
      x: Math.round(p.x * workingWidth),
      y: Math.round(p.y * workingHeight),
    }))

    const left = Math.max(0, Math.min(...actualPoints.map((p) => p.x)))
    const top = Math.max(0, Math.min(...actualPoints.map((p) => p.y)))
    const right = Math.min(workingWidth, Math.max(...actualPoints.map((p) => p.x)))
    const bottom = Math.min(
      workingHeight,
      Math.max(...actualPoints.map((p) => p.y))
    )

    const width = right - left
    const height = bottom - top

    if (width < 10 || height < 10) {
      return NextResponse.json(
        { error: 'Selected crop area is too small' },
        { status: 400 }
      )
    }

    await sharp(inputPath)
      .rotate(rotation)
      .extract({ left, top, width, height })
      .png({ compressionLevel: 6 })
      .toFile(tempPath)

    // Copy + unlink for Windows file-lock safety
    await copyUploadFile(tempName, workName)
    await deleteUploadFile(tempName)

    // Refresh thumbnail so editor filmstrip stays accurate
    await sharp(inputPath)
      .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
      .png({ compressionLevel: 8 })
      .toFile(thumbPath)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error cropping image:', error)
    return NextResponse.json(
      { error: 'Failed to crop image' },
      { status: 500 }
    )
  }
}
