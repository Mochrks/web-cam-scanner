import { NextResponse } from "next/server"
import sharp from "sharp"
import path from "path"
import fs from "fs/promises"

sharp.cache(false)

interface Point {
  x: number
  y: number
}

interface CropRequest {
  id: string
  points: Point[]
  rotation: number
}

export async function POST(request: Request) {
  try {
    const { id, points, rotation } = (await request.json()) as CropRequest

    if (!id || !points || points.length !== 4) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    const inputPath = path.join(uploadsDir, `${id}.png`)
    const tempPath = path.join(uploadsDir, `temp_${id}.png`)

    // Get the image metadata
    const metadata = await sharp(inputPath).metadata();
    if (!metadata || !metadata.width || !metadata.height) {
      throw new Error("Unable to get image dimensions");
    }

    // Adjust metadata if rotated for coordinate calculation
    const isRotated = rotation === 90 || rotation === 270;
    const workingWidth = isRotated ? metadata.height : metadata.width;
    const workingHeight = isRotated ? metadata.width : metadata.height;

    // Convert normalized points to actual pixel coordinates
    const actualPoints = points.map((point) => ({
      x: Math.round(point.x * workingWidth!),
      y: Math.round(point.y * workingHeight!),
    }));

    const left = Math.max(0, Math.min(...actualPoints.map((p) => p.x)));
    const top = Math.max(0, Math.min(...actualPoints.map((p) => p.y)));
    const right = Math.min(workingWidth!, Math.max(...actualPoints.map((p) => p.x)));
    const bottom = Math.min(workingHeight!, Math.max(...actualPoints.map((p) => p.y)));
    
    const width = right - left;
    const height = bottom - top;

    if (width <= 0 || height <= 0) {
       throw new Error("Invalid crop area");
    }

    // Process the image
    await sharp(inputPath)
      .rotate(rotation || 0)
      .extract({
        left,
        top,
        width,
        height,
      })
      .toFile(tempPath)

    // Replace the original file with the cropped version
    // Use copy and unlink for better reliability on Windows than rename
    await fs.copyFile(tempPath, inputPath)
    await fs.unlink(tempPath)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error cropping image:", error)
    return NextResponse.json(
      {
        error: "Error cropping image",
        details: (error as Error).message,
      },
      { status: 500 },
    )
  }
}

