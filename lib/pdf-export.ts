import { PDFDocument } from 'pdf-lib'

export interface PdfExportOptions {
  pageMode?: 'a4' | 'fit'
  marginPt?: number
}

// A4 dimensions in PDF points (72 pt/in)
const A4_WIDTH = 595.28
const A4_HEIGHT = 841.89

/**
 * Bundle processed PNG document scans into a single multi-page PDF on the client.
 */
export async function generateMultiPagePdf(
  ids: string[],
  options: PdfExportOptions = {}
): Promise<Blob> {
  const { pageMode = 'a4', marginPt = 24 } = options
  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle('NextGen CamScanner Export')
  pdfDoc.setCreator('NextGen CamScanner Studio v2.0')

  for (const fileId of ids) {
    const response = await fetch(`/api/uploads/processed_${fileId}.png`, {
      cache: 'no-store',
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch processed page ${fileId}`)
    }
    const bytes = new Uint8Array(await response.arrayBuffer())
    const image = await pdfDoc.embedPng(bytes)
    const { width: imgW, height: imgH } = image.scale(1)

    if (pageMode === 'fit') {
      const page = pdfDoc.addPage([imgW, imgH])
      page.drawImage(image, { x: 0, y: 0, width: imgW, height: imgH })
      continue
    }

    // Auto-orient A4 portrait or landscape based on document aspect ratio
    const isLandscape = imgW > imgH
    const pageW = isLandscape ? A4_HEIGHT : A4_WIDTH
    const pageH = isLandscape ? A4_WIDTH : A4_HEIGHT
    const page = pdfDoc.addPage([pageW, pageH])

    const maxW = pageW - marginPt * 2
    const maxH = pageH - marginPt * 2
    const scale = Math.min(maxW / imgW, maxH / imgH)
    const drawW = imgW * scale
    const drawH = imgH * scale

    page.drawImage(image, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    })
  }

  const pdfBytes = await pdfDoc.save()
  return new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
}
