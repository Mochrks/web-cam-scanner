import { NextResponse } from 'next/server'
import sharp from 'sharp'
import { z } from 'zod'
import { isValidUuid } from '@/lib/security'
import { getUploadFilePath, uploadFileExists } from '@/lib/storage'

sharp.cache(false)

const ProcessRequestSchema = z.object({
  id: z.string().refine(isValidUuid, 'Invalid document ID'),
  brightness: z.number().min(-100).max(100).default(10),
  contrast: z.number().min(-100).max(100).default(35),
  saturation: z.number().min(-100).max(100).default(0),
  sharpness: z.number().min(0).max(100).default(25),
  hueRotate: z.number().min(0).max(360).default(0),
  sepia: z.number().min(0).max(100).default(0),
  invert: z.boolean().default(false),
  isColor: z.boolean().default(false),
})

export async function POST(request: Request) {
  try {
    const rawBody = await request.json()
    const parsed = ProcessRequestSchema.safeParse(rawBody)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid filter parameters', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const {
      id,
      brightness,
      contrast,
      saturation,
      sharpness,
      hueRotate,
      sepia,
      invert,
      isColor,
    } = parsed.data

    const inputName = `${id}.png`
    if (!(await uploadFileExists(inputName))) {
      return NextResponse.json({ error: 'Input document not found' }, { status: 404 })
    }

    const inputPath = getUploadFilePath(inputName)
    const outputPath = getUploadFilePath(`processed_${id}.png`)

    let imageProcessor = sharp(inputPath)

    if (!isColor) {
      imageProcessor = imageProcessor.grayscale()
    }

    // Clamp brightness/saturation > 0 so Sharp modulate never throws at -100
    const brightnessFactor = Math.max(0.05, 1 + brightness / 100)
    const saturationFactor = Math.max(0.0, 1 + saturation / 100)

    imageProcessor = imageProcessor.modulate({
      brightness: brightnessFactor,
      saturation: saturationFactor,
      hue: Math.round(hueRotate),
    })

    if (contrast !== 0) {
      const clampedContrast = Math.max(-100, Math.min(100, contrast))
      const factor = (259 * (clampedContrast + 255)) / (255 * (259 - clampedContrast))
      imageProcessor = imageProcessor.linear(factor, -(128 * factor) + 128)
    }

    if (sharpness > 0) {
      imageProcessor = imageProcessor.sharpen({
        sigma: Math.max(0.3, sharpness / 45),
      })
    }

    if (invert) {
      imageProcessor = imageProcessor.negate({ alpha: false })
    }

    if (sepia > 0) {
      const s = sepia / 100
      imageProcessor = imageProcessor.recomb([
        [0.393 + 0.607 * (1 - s), 0.769 - 0.769 * (1 - s), 0.189 - 0.189 * (1 - s)],
        [0.349 - 0.349 * (1 - s), 0.686 + 0.314 * (1 - s), 0.168 - 0.168 * (1 - s)],
        [0.272 - 0.272 * (1 - s), 0.534 - 0.534 * (1 - s), 0.131 + 0.869 * (1 - s)],
      ])
    }

    await imageProcessor.png({ compressionLevel: 6 }).toFile(outputPath)

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error('Error processing image:', error)
    return NextResponse.json(
      { error: 'Failed to process image' },
      { status: 500 }
    )
  }
}
