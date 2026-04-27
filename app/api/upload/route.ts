import { NextResponse } from "next/server"
import sharp from "sharp"
import { v4 as uuidv4 } from "uuid"
import path from "path"
import fs from "fs/promises"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    await fs.mkdir(uploadsDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    const id = uuidv4()
    const filename = `${id}.png`

    // Process the image: Save original and thumbnail
    const sharpImage = sharp(buffer)
    
    // Save original (without destructive grayscale)
    await sharpImage
      .toFile(path.join(uploadsDir, filename))

    // Save thumbnail (smaller, faster to load)
    await sharpImage
      .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
      .toFile(path.join(uploadsDir, `thumb_${filename}`))

    return NextResponse.json({ id })
  } catch (error) {
    console.error("Error in upload route:", error)
    return NextResponse.json(
      {
        error: "Error uploading image",
        details: (error as Error).message,
      },
      { status: 500 },
    )
  }
}

