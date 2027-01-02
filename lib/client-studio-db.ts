import type { FilterConfig } from './scanner-presets'

export type DocumentBlobKind = 'work' | 'orig' | 'thumb' | 'processed'

export interface NormalizedCropPoint {
  x: number
  y: number
}

interface StoredDocumentRecord {
  id: string
  work: Blob
  orig: Blob
  thumb: Blob
  processed?: Blob
  createdAt: number
}

const DB_NAME = 'camscanner_studio_v2'
const STORE_NAME = 'documents'
const DB_VERSION = 1
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB
const MAX_CANVAS_EDGE = 2800 // Crisp 300 DPI A4 while staying safe under mobile Safari canvas RAM
const TTL_MS = 2 * 60 * 60 * 1000 // 2 hours

let dbPromise: Promise<IDBDatabase> | null = null
let cleanedOnce = false

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Browser storage (IndexedDB) is unavailable'))
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => {
        dbPromise = null
        reject(req.error || new Error('Failed to open local studio database'))
      }
    })
  }
  return dbPromise
}

async function getRecord(id: string): Promise<StoredDocumentRecord | null> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(id)
    req.onsuccess = () => resolve((req.result as StoredDocumentRecord | undefined) || null)
    req.onerror = () => reject(req.error || new Error('Failed to read document'))
  })
}

async function putRecord(record: StoredDocumentRecord): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(record)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error || new Error('Failed to save document'))
  })
}

export async function deleteDocument(id: string): Promise<void> {
  try {
    const db = await openDb()
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    })
  } catch {
    // non-fatal
  }
}

async function purgeExpiredRecords(): Promise<void> {
  if (cleanedOnce) return
  cleanedOnce = true
  try {
    const db = await openDb()
    const cutoff = Date.now() - TTL_MS
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const cursorReq = store.openCursor()
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result
        if (!cursor) return
        const rec = cursor.value as StoredDocumentRecord
        if (rec.createdAt < cutoff) {
          cursor.delete()
        }
        cursor.continue()
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    })
  } catch {
    // non-fatal
  }
}

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

async function hasValidImageHeader(file: Blob): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (header.length < 12) return false
  // PNG
  if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47) return true
  // JPEG
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return true
  // WEBP
  if (
    header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46 &&
    header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50
  ) return true
  // GIF
  if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46) return true
  // BMP
  if (header[0] === 0x42 && header[1] === 0x4d) return true
  return false
}

async function decodeBlobToSource(
  blob: Blob
): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      }
    } catch {
      // Fall back to HTMLImageElement
    }
  }

  const url = URL.createObjectURL(blob)
  const img = new Image()
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Unsupported or corrupted image file'))
    }
    img.src = url
  })

  return {
    source: img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    release: () => URL.revokeObjectURL(url),
  }
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode PNG image'))),
      'image/png'
    )
  })
}

async function renderThumbnailBlob(sourceCanvas: HTMLCanvasElement): Promise<Blob> {
  const maxDim = 400
  const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height))
  const tw = Math.max(1, Math.round(sourceCanvas.width * scale))
  const th = Math.max(1, Math.round(sourceCanvas.height * scale))

  const thumb = document.createElement('canvas')
  thumb.width = tw
  thumb.height = th
  const ctx = thumb.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(sourceCanvas, 0, 0, tw, th)
  return canvasToPngBlob(thumb)
}

/**
 * Ingest a user image file locally into IndexedDB (100% browser-side, zero serverless FS errors).
 */
export async function ingestDocumentFile(file: File): Promise<string> {
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File must be between 1 byte and 10 MB')
  }
  if (!(await hasValidImageHeader(file))) {
    throw new Error('Unsupported or invalid image file format')
  }

  void purgeExpiredRecords()

  const decoded = await decodeBlobToSource(file)
  try {
    const scale = Math.min(1, MAX_CANVAS_EDGE / Math.max(decoded.width, decoded.height))
    const width = Math.max(1, Math.round(decoded.width * scale))
    const height = Math.max(1, Math.round(decoded.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unavailable')
    ctx.drawImage(decoded.source, 0, 0, width, height)

    const [workBlob, thumbBlob] = await Promise.all([
      canvasToPngBlob(canvas),
      renderThumbnailBlob(canvas),
    ])

    const id = generateUuidV4()
    await putRecord({
      id,
      work: workBlob,
      orig: workBlob,
      thumb: thumbBlob,
      createdAt: Date.now(),
    })

    return id
  } finally {
    decoded.release()
  }
}

/**
 * Retrieve a stored PNG Blob from IndexedDB, transparently falling back to /api/uploads
 * for any legacy server-hosted session links.
 */
export async function getDocumentBlob(
  id: string,
  kind: DocumentBlobKind
): Promise<Blob | null> {
  try {
    const rec = await getRecord(id)
    if (rec) {
      if (kind === 'processed') return rec.processed || rec.work
      return rec[kind]
    }
  } catch {
    // Fallback to API below
  }

  try {
    const prefix =
      kind === 'orig'
        ? 'orig_'
        : kind === 'thumb'
        ? 'thumb_'
        : kind === 'processed'
        ? 'processed_'
        : ''
    const res = await fetch(`/api/uploads/${prefix}${id}.png`, { cache: 'no-store' })
    if (res.ok) return await res.blob()
  } catch {
    // unavailable
  }

  return null
}

/**
 * Apply rotation (multiple of 90°) + 4-corner bounding crop locally and refresh thumbnail.
 */
export async function cropDocument(
  id: string,
  points: NormalizedCropPoint[],
  rotation: number
): Promise<void> {
  const rec = await getRecord(id)
  if (!rec) throw new Error('Document session not found in browser storage')

  const normRot = ((rotation % 360) + 360) % 360
  const decoded = await decodeBlobToSource(rec.work)
  try {
    const isRotated = normRot === 90 || normRot === 270
    const workW = isRotated ? decoded.height : decoded.width
    const workH = isRotated ? decoded.width : decoded.height

    const rotCanvas = document.createElement('canvas')
    rotCanvas.width = workW
    rotCanvas.height = workH
    const rotCtx = rotCanvas.getContext('2d')
    if (!rotCtx) throw new Error('Canvas 2D unavailable')

    rotCtx.translate(workW / 2, workH / 2)
    rotCtx.rotate((normRot * Math.PI) / 180)
    rotCtx.drawImage(decoded.source, -decoded.width / 2, -decoded.height / 2)

    const xs = points.map((p) => Math.round(Math.max(0, Math.min(1, p.x)) * workW))
    const ys = points.map((p) => Math.round(Math.max(0, Math.min(1, p.y)) * workH))
    const left = Math.max(0, Math.min(...xs))
    const top = Math.max(0, Math.min(...ys))
    const right = Math.min(workW, Math.max(...xs))
    const bottom = Math.min(workH, Math.max(...ys))

    const cropW = right - left
    const cropH = bottom - top
    if (cropW < 10 || cropH < 10) {
      throw new Error('Selected crop area is too small')
    }

    const cropCanvas = document.createElement('canvas')
    cropCanvas.width = cropW
    cropCanvas.height = cropH
    const cropCtx = cropCanvas.getContext('2d')
    if (!cropCtx) throw new Error('Canvas 2D unavailable')
    cropCtx.drawImage(rotCanvas, left, top, cropW, cropH, 0, 0, cropW, cropH)

    const [workBlob, thumbBlob] = await Promise.all([
      canvasToPngBlob(cropCanvas),
      renderThumbnailBlob(cropCanvas),
    ])

    await putRecord({
      ...rec,
      work: workBlob,
      thumb: thumbBlob,
      processed: undefined,
    })
  } finally {
    decoded.release()
  }
}

/**
 * Restore the untouched original upload backup non-destructively.
 */
export async function restoreOriginalDocument(id: string): Promise<void> {
  const rec = await getRecord(id)
  if (!rec) throw new Error('Original document backup not found')

  const decoded = await decodeBlobToSource(rec.orig)
  try {
    const canvas = document.createElement('canvas')
    canvas.width = decoded.width
    canvas.height = decoded.height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unavailable')
    ctx.drawImage(decoded.source, 0, 0)
    const thumbBlob = await renderThumbnailBlob(canvas)

    await putRecord({
      ...rec,
      work: rec.orig,
      thumb: thumbBlob,
      processed: undefined,
    })
  } finally {
    decoded.release()
  }
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v
}

/**
 * Cross-browser pixel-accurate optical enhancement (identical on Chrome, Firefox, macOS & iOS Safari)
 * including real 3x3 unsharp-mask convolution for crisp document text.
 */
export async function processDocument(
  id: string,
  config: FilterConfig
): Promise<void> {
  const rec = await getRecord(id)
  if (!rec) throw new Error('Document session not found in browser storage')

  const decoded = await decodeBlobToSource(rec.work)
  try {
    const w = decoded.width
    const h = decoded.height
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('Canvas 2D unavailable')
    ctx.drawImage(decoded.source, 0, 0)

    const imgData = ctx.getImageData(0, 0, w, h)
    const data = imgData.data

    const bFactor = Math.max(0.05, 1 + config.brightness / 100)
    const cVal = Math.max(-100, Math.min(100, config.contrast))
    const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal))
    const sFactor = Math.max(0, 1 + config.saturation / 100)
    const sepia = Math.max(0, Math.min(100, config.sepia)) / 100
    const hueRad = ((config.hueRotate % 360) * Math.PI) / 180
    const cosH = Math.cos(hueRad)
    const sinH = Math.sin(hueRad)
    const hasHue = config.hueRotate % 360 !== 0
    const isGray = !config.isColor
    const invert = config.invert

    // Precompute hue-rotation matrix terms (standard SVG/CSS hue-rotate matrix)
    const h00 = 0.213 + cosH * 0.787 - sinH * 0.213
    const h01 = 0.715 - cosH * 0.715 - sinH * 0.715
    const h02 = 0.072 - cosH * 0.072 + sinH * 0.928
    const h10 = 0.213 - cosH * 0.213 + sinH * 0.143
    const h11 = 0.715 + cosH * 0.285 + sinH * 0.14
    const h12 = 0.072 - cosH * 0.072 - sinH * 0.283
    const h20 = 0.213 - cosH * 0.213 - sinH * 0.787
    const h21 = 0.715 - cosH * 0.715 + sinH * 0.715
    const h22 = 0.072 + cosH * 0.928 + sinH * 0.072

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i]
      let g = data[i + 1]
      let b = data[i + 2]

      // 1. Grayscale (Rec.709) or Saturation + Hue Rotate
      if (isGray) {
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
        r = lum
        g = lum
        b = lum
      } else {
        if (sFactor !== 1) {
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
          r = lum + (r - lum) * sFactor
          g = lum + (g - lum) * sFactor
          b = lum + (b - lum) * sFactor
        }
        if (hasHue) {
          const nr = r * h00 + g * h01 + b * h02
          const ng = r * h10 + g * h11 + b * h12
          const nb = r * h20 + g * h21 + b * h22
          r = nr
          g = ng
          b = nb
        }
      }

      // 2. Brightness & Linear Contrast
      if (bFactor !== 1) {
        r *= bFactor
        g *= bFactor
        b *= bFactor
      }
      if (cVal !== 0) {
        r = cFactor * (r - 128) + 128
        g = cFactor * (g - 128) + 128
        b = cFactor * (b - 128) + 128
      }

      // 3. Invert (Blueprint mode)
      if (invert) {
        r = 255 - clampByte(r)
        g = 255 - clampByte(g)
        b = 255 - clampByte(b)
      }

      // 4. Sepia Archive tint
      if (sepia > 0) {
        const sr = clampByte(r)
        const sg = clampByte(g)
        const sb = clampByte(b)
        r = sr * (1 - 0.607 * sepia) + sg * (0.769 * sepia) + sb * (0.189 * sepia)
        g = sr * (0.349 * sepia) + sg * (1 - 0.314 * sepia) + sb * (0.168 * sepia)
        b = sr * (0.272 * sepia) + sg * (0.534 * sepia) + sb * (1 - 0.869 * sepia)
      }

      data[i] = clampByte(r)
      data[i + 1] = clampByte(g)
      data[i + 2] = clampByte(b)
    }

    // 5. Crisp 3x3 Unsharp-Mask Sharpness pass for sharp scanned text & table lines
    if (config.sharpness > 0 && w >= 3 && h >= 3) {
      const amount = (Math.min(100, config.sharpness) / 100) * 1.15
      const src = new Uint8ClampedArray(data)
      const stride = w * 4

      for (let y = 1; y < h - 1; y++) {
        const row = y * stride
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x * 4
          for (let c = 0; c < 3; c++) {
            const center = src[idx + c]
            const neighbors =
              (src[idx - 4 + c] +
                src[idx + 4 + c] +
                src[idx - stride + c] +
                src[idx + stride + c]) *
              0.25
            data[idx + c] = clampByte(center + (center - neighbors) * amount)
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0)
    const processedBlob = await canvasToPngBlob(canvas)

    await putRecord({
      ...rec,
      processed: processedBlob,
    })
  } finally {
    decoded.release()
  }
}
