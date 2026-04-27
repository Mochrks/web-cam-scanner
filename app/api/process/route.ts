import { NextResponse } from "next/server"
import sharp from "sharp"
import path from "path"
import fs from "fs/promises"

sharp.cache(false)

export async function POST(request: Request) {
  try {
    const { id, brightness, contrast, saturation, sharpness, isColor, hueRotate, sepia, invert } = await request.json()

    if (!id) {
      return NextResponse.json({ error: "No image ID provided" }, { status: 400 })
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    const inputPath = path.join(uploadsDir, `${id}.png`)
    const outputPath = path.join(uploadsDir, `processed_${id}.png`)

    // Check if input file exists
    try {
      await fs.access(inputPath)
    } catch {
      return NextResponse.json({ error: "Input file not found" }, { status: 404 })
    }

    let imageProcessor = sharp(inputPath)

    // Apply adjustments
    // Grayscale
    if (!isColor) {
      imageProcessor = imageProcessor.grayscale()
    }

    // Brightness and Saturation
    imageProcessor = imageProcessor.modulate({
      brightness: (Number(brightness) / 100) + 1,
      saturation: (Number(saturation) / 100) + 1,
      hue: Number(hueRotate) || 0
    })

    // Contrast logic (using .linear for better control)
    const contrastVal = Number(contrast)
    if (contrastVal !== 0) {
      const factor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal))
      imageProcessor = imageProcessor.linear(factor, -(128 * factor) + 128)
    }

    // Sharpness
    if (sharpness && Number(sharpness) > 0) {
      imageProcessor = imageProcessor.sharpen({
        sigma: Number(sharpness) / 50,
      })
    }

    // Invert
    if (invert) {
      imageProcessor = imageProcessor.negate()
    }

    // Sepia (Simulated via tint/color balance if needed, but CSS filter is easier for preview)
    // For final output, we can use a color matrix if sharp supports it easily
    // Sharp's .recomb() can be used for custom color matrices (sepia matrix)
    if (sepia && Number(sepia) > 0) {
      const sepiaFactor = Number(sepia) / 100
      imageProcessor = imageProcessor.recomb([
        [0.393 + 0.607 * (1 - sepiaFactor), 0.769 - 0.769 * (1 - sepiaFactor), 0.189 - 0.189 * (1 - sepiaFactor)],
        [0.349 - 0.349 * (1 - sepiaFactor), 0.686 + 0.314 * (1 - sepiaFactor), 0.168 - 0.168 * (1 - sepiaFactor)],
        [0.272 - 0.272 * (1 - sepiaFactor), 0.534 - 0.534 * (1 - sepiaFactor), 0.131 + 0.869 * (1 - sepiaFactor)]
      ])
    }

    // Save the processed image
    await imageProcessor.toFile(outputPath)

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error("Error processing image:", error)
    return NextResponse.json(
      {
        error: "Error processing image",
        details: (error as Error).message,
      },
      { status: 500 },
    )
  }
}

