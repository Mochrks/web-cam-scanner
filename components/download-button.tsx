'use client'

import { useState } from 'react'
import JSZip from 'jszip'
import {
  Download,
  FileText,
  FolderArchive,
  Image as ImageIcon,
  Share2,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { generateMultiPagePdf } from '@/lib/pdf-export'
import { getDocumentBlob } from '@/lib/client-studio-db'

function slugifyTitle(title: string): string {
  const clean = title
    .trim()
    .replace(/[^a-zA-Z0-9-_ ]+/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 48)
  return clean || 'camscanner_export'
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

async function convertBlobToJpgBlob(sourceBlob: Blob, quality: number): Promise<Blob> {
  const url = URL.createObjectURL(sourceBlob)
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('Failed to load image for JPG export'))
      img.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unavailable')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0)

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('JPG encoding failed'))),
        'image/jpeg',
        quality
      )
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function DownloadButton({
  id,
  ids,
  docTitle = 'Scanned Document',
}: {
  id?: string
  ids?: string[]
  docTitle?: string
}) {
  const list = ids && ids.length > 0 ? ids : id ? [id] : []
  const fileBase = slugifyTitle(docTitle)

  const [busyMode, setBusyMode] = useState<'pdf' | 'png' | 'zip' | 'jpg' | null>(null)
  const [jpgQuality, setJpgQuality] = useState<number>(0.92)
  const [shareStatus, setShareStatus] = useState<'idle' | 'shared' | 'copied'>('idle')
  const [error, setError] = useState<string | null>(null)

  const handleDownloadPng = async () => {
    if (list.length === 0) return
    setBusyMode('png')
    setError(null)
    try {
      for (let i = 0; i < list.length; i++) {
        const blob = await getDocumentBlob(list[i], 'processed')
        if (!blob) throw new Error(`Missing page ${i + 1}`)
        triggerBlobDownload(blob, `${fileBase}_page_${String(i + 1).padStart(2, '0')}.png`)
        if (i < list.length - 1) {
          await new Promise((r) => setTimeout(r, 180))
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PNG download failed')
    } finally {
      setBusyMode(null)
    }
  }

  const handleDownloadPdf = async () => {
    if (list.length === 0) return
    setBusyMode('pdf')
    setError(null)
    try {
      const pdfBlob = await generateMultiPagePdf(list, { pageMode: 'a4' })
      triggerBlobDownload(pdfBlob, `${fileBase}.pdf`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF generation failed')
    } finally {
      setBusyMode(null)
    }
  }

  const handleDownloadZip = async () => {
    if (list.length === 0) return
    setBusyMode('zip')
    setError(null)
    try {
      const zip = new JSZip()
      const folder = zip.folder(fileBase)
      await Promise.all(
        list.map(async (fileId, index) => {
          const blob = await getDocumentBlob(fileId, 'processed')
          if (!blob) throw new Error(`Missing page ${index + 1}`)
          folder?.file(`${fileBase}_${String(index + 1).padStart(2, '0')}.png`, blob)
        })
      )
      const content = await zip.generateAsync({ type: 'blob' })
      triggerBlobDownload(content, `${fileBase}_png_batch.zip`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ZIP creation failed')
    } finally {
      setBusyMode(null)
    }
  }

  const handleDownloadJpg = async () => {
    if (list.length === 0) return
    setBusyMode('jpg')
    setError(null)
    try {
      if (list.length === 1) {
        const srcBlob = await getDocumentBlob(list[0], 'processed')
        if (!srcBlob) throw new Error('Missing processed page')
        const blob = await convertBlobToJpgBlob(srcBlob, jpgQuality)
        triggerBlobDownload(blob, `${fileBase}.jpg`)
      } else {
        const zip = new JSZip()
        const folder = zip.folder(`${fileBase}_jpg`)
        for (let i = 0; i < list.length; i++) {
          const srcBlob = await getDocumentBlob(list[i], 'processed')
          if (!srcBlob) throw new Error(`Missing page ${i + 1}`)
          const blob = await convertBlobToJpgBlob(srcBlob, jpgQuality)
          folder?.file(`${fileBase}_${String(i + 1).padStart(2, '0')}.jpg`, blob)
        }
        const archive = await zip.generateAsync({ type: 'blob' })
        triggerBlobDownload(archive, `${fileBase}_jpg_batch.zip`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'JPG export failed')
    } finally {
      setBusyMode(null)
    }
  }

  const handleShare = async () => {
    setError(null)
    try {
      // Share actual PDF file directly via Web Share API Level 2 when supported
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
        const pdfBlob = await generateMultiPagePdf(list, { pageMode: 'a4' })
        const pdfFile = new File([pdfBlob], `${fileBase}.pdf`, {
          type: 'application/pdf',
        })
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: docTitle,
            files: [pdfFile],
          })
          setShareStatus('shared')
          setTimeout(() => setShareStatus('idle'), 2500)
          return
        }
      }

      await navigator.clipboard.writeText(window.location.href)
      setShareStatus('copied')
      setTimeout(() => setShareStatus('idle'), 2500)
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setError('Use Export PDF or Download PNG to share on this browser.')
      }
    }
  }

  return (
    <div className="space-y-3 w-full">
      {/* Primary CTA: Multi-Page PDF */}
      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={busyMode !== null}
        className="pill-btn w-full h-12 bg-emeraldScan text-white text-xs shadow-sm hover:brightness-110 disabled:opacity-60"
      >
        {busyMode === 'pdf' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        <span>
          {busyMode === 'pdf'
            ? 'Building A4 PDF...'
            : list.length > 1
            ? `Export Single PDF (${list.length} Pages)`
            : 'Export as A4 PDF'}
        </span>
      </button>

      {/* Lossless PNG */}
      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={busyMode !== null}
        className="pill-btn w-full h-11 border border-border bg-[#171c28] text-white dark:bg-white/10 text-xs hover:brightness-110 disabled:opacity-60"
      >
        {busyMode === 'png' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span>
          {list.length > 1 ? `Download All PNG (${list.length} Files)` : 'Download Lossless PNG'}
        </span>
      </button>

      {/* Batch ZIP */}
      {list.length > 1 && (
        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={busyMode !== null}
          className="pill-btn w-full h-11 border border-border bg-muted text-foreground text-xs hover:border-emeraldScan disabled:opacity-60"
        >
          {busyMode === 'zip' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FolderArchive className="h-4 w-4 text-emeraldScan" />
          )}
          <span>{busyMode === 'zip' ? 'Packaging ZIP...' : 'Download PNG Batch as ZIP'}</span>
        </button>
      )}

      {/* Compact JPG */}
      <div className="rounded-xl border border-border bg-background/60 p-3 space-y-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-muted-foreground">
          <span>JPG Compression</span>
          <div className="flex gap-1.5">
            {[
              { label: 'High 92%', val: 0.92 },
              { label: 'Compact 75%', val: 0.75 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setJpgQuality(opt.val)}
                className={`rounded px-2 py-0.5 border ${
                  jpgQuality === opt.val
                    ? 'border-emeraldScan bg-emeraldScan/15 text-emeraldScan'
                    : 'border-border opacity-70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownloadJpg}
          disabled={busyMode !== null}
          className="pill-btn w-full h-9 border border-border bg-card text-foreground text-xs hover:border-emeraldScan disabled:opacity-60"
        >
          {busyMode === 'jpg' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span>
            {busyMode === 'jpg'
              ? 'Encoding JPG...'
              : list.length > 1
              ? 'Download JPG Bundle (ZIP)'
              : 'Download Compact JPG'}
          </span>
        </button>
      </div>

      {/* Share Batch */}
      <button
        type="button"
        onClick={handleShare}
        className="pill-btn w-full h-10 border border-border bg-transparent text-xs hover:border-emeraldScan hover:text-emeraldScan"
      >
        {shareStatus !== 'idle' ? (
          <Check className="h-4 w-4 text-emeraldScan" />
        ) : (
          <Share2 className="h-4 w-4" />
        )}
        <span>
          {shareStatus === 'copied'
            ? 'Session Link Copied!'
            : shareStatus === 'shared'
            ? 'Shared Successfully!'
            : 'Share PDF'}
        </span>
      </button>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-pinkCrop/50 bg-pinkCrop/10 px-3 py-2 text-xs font-semibold"
        >
          <AlertCircle className="h-4 w-4 text-pinkCrop shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
