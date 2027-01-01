import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import { resolveUploadPath } from '@/lib/security'

const ALLOWED_UPLOAD_FILENAME =
  /^(orig_|thumb_|processed_)?[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.png$/i

export async function GET(
  _request: Request,
  { params }: { params: { filename: string } }
) {
  const { filename } = params

  if (!ALLOWED_UPLOAD_FILENAME.test(filename)) {
    return NextResponse.json({ error: 'Invalid filename' }, { status: 400 })
  }

  try {
    const filePath = resolveUploadPath(filename)
    const buffer = await fs.readFile(filePath)
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store, max-age=0',
      },
    })
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }
}
