'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Upload,
  X,
  Loader2,
  Camera,
  AlertCircle,
  RotateCcw,
  ArrowUpRight,
  Plus,
} from 'lucide-react'
import { useDropzone, type FileRejection } from 'react-dropzone'

const MAX_FILES = 20
const MAX_BYTES = 10 * 1024 * 1024 // 10 MB

interface QueuedItem {
  key: string
  file: File
  previewUrl: string
  status: 'idle' | 'uploading' | 'done' | 'error'
  uploadedId?: string
  errorMsg?: string
}

export function UploadDropzone() {
  const [items, setItems] = useState<QueuedItem[]>([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [globalError, setGlobalError] = useState<string | null>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const itemsRef = useRef<QueuedItem[]>([])
  const router = useRouter()

  itemsRef.current = items

  // Revoke all preview ObjectURLs cleanly on unmount
  useEffect(() => {
    return () => {
      itemsRef.current.forEach((it) => URL.revokeObjectURL(it.previewUrl))
    }
  }, [])

  const addFiles = (incoming: File[]) => {
    setGlobalError(null)
    setItems((prev) => {
      const remaining = MAX_FILES - prev.length
      if (remaining <= 0) {
        setGlobalError(`Maximum ${MAX_FILES} pages allowed per batch session.`)
        return prev
      }
      const slice = incoming.slice(0, remaining)
      if (incoming.length > remaining) {
        setGlobalError(`Only ${MAX_FILES} pages per session; extra files were skipped.`)
      }
      const next: QueuedItem[] = slice.map((file, idx) => ({
        key: `${file.name}-${file.size}-${Date.now()}-${idx}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status: 'idle',
      }))
      return [...prev, ...next]
    })
  }

  const onDrop = (acceptedFiles: File[], rejections: FileRejection[]) => {
    if (rejections.length > 0) {
      const firstErr = rejections[0].errors[0]?.message || 'Unsupported file'
      setGlobalError(`Some files were skipped: ${firstErr} (JPG/PNG/WEBP, max 10 MB).`)
    }
    if (acceptedFiles.length > 0) {
      addFiles(acceptedFiles)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxSize: MAX_BYTES,
    multiple: true,
    disabled: uploading,
  })

  const removeItem = (key: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.key === key)
      if (target) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((i) => i.key !== key)
    })
  }

  const resetAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl))
    setItems([])
    setProgress(0)
    setGlobalError(null)
  }

  const handleCameraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : []
    if (selected.length > 0) addFiles(selected)
    e.target.value = ''
  }

  const failedCount = useMemo(
    () => items.filter((i) => i.status === 'error').length,
    [items]
  )

  const handleUpload = async () => {
    if (items.length === 0 || uploading) return

    setUploading(true)
    setGlobalError(null)

    const currentItems = [...items]
    let completed = currentItems.filter((i) => i.status === 'done').length
    setProgress(Math.round((completed / currentItems.length) * 100))

    let hadFailure = false

    for (let i = 0; i < currentItems.length; i++) {
      const item = currentItems[i]
      if (item.status === 'done' && item.uploadedId) continue

      setItems((prev) =>
        prev.map((it) =>
          it.key === item.key ? { ...it, status: 'uploading', errorMsg: undefined } : it
        )
      )

      try {
        const formData = new FormData()
        formData.append('file', item.file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        const data = await response.json()
        if (!response.ok || !data.id) {
          throw new Error(data.error || 'Upload failed')
        }

        currentItems[i] = { ...item, status: 'done', uploadedId: data.id }
        completed += 1
        setProgress(Math.round((completed / currentItems.length) * 100))

        setItems((prev) =>
          prev.map((it) =>
            it.key === item.key ? { ...it, status: 'done', uploadedId: data.id } : it
          )
        )
      } catch (err) {
        hadFailure = true
        const msg = err instanceof Error ? err.message : 'Network upload error'
        currentItems[i] = { ...item, status: 'error', errorMsg: msg }
        setItems((prev) =>
          prev.map((it) =>
            it.key === item.key ? { ...it, status: 'error', errorMsg: msg } : it
          )
        )
      }
    }

    const uploadedIds = currentItems
      .map((i) => i.uploadedId)
      .filter((id): id is string => Boolean(id))

    if (!hadFailure && uploadedIds.length > 0) {
      setTimeout(() => {
        router.push(`/edit/${uploadedIds[0]}?ids=${uploadedIds.join(',')}`)
      }, 450)
      return
    }

    // Always recover UI cleanly if any upload fails
    setUploading(false)
    setGlobalError(
      uploadedIds.length > 0
        ? 'Some pages failed to upload. Retry failed pages or remove them to continue.'
        : 'Upload failed. Please verify the files are valid images under 10 MB and try again.'
    )
  }

  return (
    <div className="w-full space-y-6">
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed p-6 sm:p-10 text-center cursor-pointer transition-all duration-200 ${
          isDragActive
            ? 'border-emeraldScan bg-emeraldScan/10 scale-[0.995]'
            : 'border-border bg-card hover:border-emeraldScan rounded-2xl'
        }`}
      >
        <input {...getInputProps()} />

        {items.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[380px] overflow-y-auto p-1 studio-scroll text-left">
              {items.map((item, idx) => (
                <div
                  key={item.key}
                  className={`relative rounded-xl border p-2 bg-paper dark:bg-[#151b29] transition-all ${
                    item.status === 'error'
                      ? 'border-pinkCrop'
                      : item.status === 'done'
                      ? 'border-emeraldScan'
                      : 'border-border'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/5 mb-2">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 bg-[var(--ink)] text-[var(--light)] px-2 py-0.5 font-mono text-[10px] font-bold">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {item.status === 'uploading' && (
                      <div className="absolute inset-0 bg-ink/60 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 text-[var(--scan-emerald)] animate-spin" />
                      </div>
                    )}
                  </div>
                  <p className="font-mono text-[10px] font-bold truncate">
                    {item.file.name}
                  </p>
                  <p className="font-mono text-[9px] opacity-60">
                    {(item.file.size / 1024).toFixed(0)} KB
                  </p>
                  {item.errorMsg && (
                    <p className="font-mono text-[9px] text-[var(--crop-pink)] font-bold truncate mt-0.5">
                      {item.errorMsg}
                    </p>
                  )}

                  {!uploading && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        removeItem(item.key)
                      }}
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-pinkCrop text-white border border-card flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}

              {items.length < MAX_FILES && !uploading && (
                <div className="border-2 border-dashed border-ink/40 dark:border-white/25 min-h-[160px] flex flex-col items-center justify-center gap-2 hover:border-emeraldScan hover:text-emeraldScan transition-colors">
                  <Plus className="h-7 w-7" />
                  <span className="font-mono text-[10px] font-bold uppercase">Add Page</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 dark:border-white/15 pt-4">
              <p className="font-display text-2xl font-black uppercase tracking-tight">
                {items.length} {items.length === 1 ? 'Page' : 'Pages'} Queued
              </p>
              <span className="font-mono text-xs font-bold uppercase tracking-widest opacity-65">
                Max {MAX_FILES} pages • 10 MB each
              </span>
            </div>
          </div>
        ) : (
          <div className="py-10 sm:py-14 space-y-6">
            <div className="mx-auto h-16 w-16 rounded-2xl border border-emeraldScan/30 bg-emeraldScan/15 text-emeraldScan flex items-center justify-center">
              <Upload className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight">
                {isDragActive ? 'Release to Queue Pages' : 'Drop Documents Here'}
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto font-medium">
                Drag &amp; drop up to {MAX_FILES} document photos, browse files, or capture
                directly with your camera.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <span className="rounded-full border border-border bg-paper/60 px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-muted-foreground">
                JPG • PNG • WEBP
              </span>
              <span className="rounded-full border border-border bg-paper/60 px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-muted-foreground">
                Max 10 MB / File
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  cameraInputRef.current?.click()
                }}
                className="pill-btn h-8 px-4 border border-border bg-card text-foreground text-[11px] hover:border-emeraldScan"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Use Camera</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden mobile camera capture input */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCameraChange}
        className="hidden"
      />

      {globalError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-pinkCrop/50 bg-pinkCrop/10 px-4 py-3 text-sm font-semibold text-foreground"
        >
          <AlertCircle className="h-5 w-5 text-[var(--crop-pink)] shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-4">
          {uploading ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
                <span className="inline-flex items-center gap-2 text-[var(--scan-emerald)]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Normalizing &amp; Backing Up Originals...
                </span>
                <span className="text-xl font-black">{progress}%</span>
              </div>
              <div className="h-4 w-full rounded-full border border-border bg-muted overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-[var(--scan-emerald)] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={resetAll}
                className="pill-btn h-12 px-6 border border-border bg-card text-foreground text-sm hover:border-emeraldScan"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Queue</span>
              </button>

              <button
                type="button"
                onClick={handleUpload}
                className="pill-btn flex-1 h-12 px-8 bg-emeraldScan text-white text-sm shadow-sm hover:brightness-110"
              >
                <span>
                  {failedCount > 0
                    ? `Retry ${failedCount} Failed & Launch Studio`
                    : `Scan ${items.length} ${items.length === 1 ? 'Page' : 'Pages'} in Studio`}
                </span>
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
