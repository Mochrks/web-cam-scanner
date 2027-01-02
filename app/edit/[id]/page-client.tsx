'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { PreviewImage } from '@/components/studio/preview-image'
import { EditControls } from '@/components/edit-controls'
import { CropTool } from '@/components/crop-tool'
import {
  Crop,
  Sliders,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Columns2,
  Undo2,
  Redo2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Wand2,
  Loader2,
  Keyboard,
  AlertCircle,
  Check,
  Pencil,
  ScanLine,
  Sun,
  Moon,
} from 'lucide-react'
import {
  DEFAULT_FILTER_CONFIG,
  SCANNER_PRESETS,
  type FilterConfig,
} from '@/lib/scanner-presets'
import {
  deleteDocument,
  ingestDocumentFile,
  processDocument,
} from '@/lib/client-studio-db'
import { useDocumentUrl } from '@/lib/use-document-url'

function PageThumb({
  fileId,
  version,
  pageNumber,
}: {
  fileId: string
  version: number
  pageNumber: number
}) {
  const { url } = useDocumentUrl(fileId, 'thumb', version)
  if (!url) {
    return (
      <div className="h-full w-full flex items-center justify-center text-muted-foreground/50">
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    )
  }
  return (
    <img
      src={url}
      alt={`Page ${pageNumber}`}
      className="h-full w-full object-contain"
    />
  )
}

function StagePreview({
  id,
  version,
  alt,
  filters,
  zoom,
  compareMode,
  peekingOriginal,
}: {
  id: string
  version: number
  alt: string
  filters: FilterConfig
  zoom: number
  compareMode: boolean
  peekingOriginal: boolean
}) {
  const { url, loading, missing } = useDocumentUrl(id, 'work', version)

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-emeraldScan" />
        <span className="font-mono text-xs uppercase">Loading document...</span>
      </div>
    )
  }

  if (missing || !url) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-display text-lg font-bold">Document not found in this browser session</p>
        <p className="text-sm text-muted-foreground max-w-sm">
          Scanned pages are stored privately in your browser. Upload your document again to edit.
        </p>
        <Link
          href="/#upload-hub"
          className="pill-btn h-10 px-5 bg-emeraldScan text-white text-xs hover:brightness-110"
        >
          <ScanLine className="h-4 w-4" />
          <span>Scan Again</span>
        </Link>
      </div>
    )
  }

  return (
    <PreviewImage
      key={`${id}-${version}`}
      src={url}
      alt={alt}
      filters={filters}
      zoom={zoom}
      compareMode={compareMode}
      peekingOriginal={peekingOriginal}
    />
  )
}

function getPresetBadge(cfg: FilterConfig): string {
  const match = SCANNER_PRESETS.find(
    (p) =>
      p.config.brightness === cfg.brightness &&
      p.config.contrast === cfg.contrast &&
      p.config.isColor === cfg.isColor &&
      p.config.invert === cfg.invert &&
      p.config.sepia === cfg.sepia
  )
  return match ? match.badge : 'CUS'
}

export function EditPageClient({ id }: { id: string }) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const addFileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const initialIds = useMemo(() => {
    const raw = searchParams.get('ids')
    const list = raw ? raw.split(',').filter(Boolean) : [id]
    return list.length > 0 ? list : [id]
  }, [searchParams, id])

  const [ids, setIds] = useState<string[]>(initialIds)
  const [currentId, setCurrentId] = useState<string>(id)
  const [docTitle, setDocTitle] = useState<string>(
    searchParams.get('title') || 'Scanned Document'
  )
  const [mode, setMode] = useState<'enhance' | 'crop'>('enhance')
  const [zoom, setZoom] = useState<number>(100)
  const [compareMode, setCompareMode] = useState(false)
  const [peekingOriginal, setPeekingOriginal] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)

  // Per-page filters + per-page Undo/Redo history stack
  const [filtersByPage, setFiltersByPage] = useState<Record<string, FilterConfig>>({})
  const [undoStack, setUndoStack] = useState<Record<string, FilterConfig[]>>({})
  const [redoStack, setRedoStack] = useState<Record<string, FilterConfig[]>>({})
  const [versionsByPage, setVersionsByPage] = useState<Record<string, number>>({})

  // Batch processing & inline add-page states
  const [addingPage, setAddingPage] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState('')
  const [error, setError] = useState<string | null>(null)

  const currentIndex = Math.max(0, ids.indexOf(currentId))
  const currentFilters = filtersByPage[currentId] || DEFAULT_FILTER_CONFIG
  const currentVersion = versionsByPage[currentId] || 0
  const canUndo = (undoStack[currentId]?.length || 0) > 0
  const canRedo = (redoStack[currentId]?.length || 0) > 0

  const commitFilterChange = useCallback(
    (targetId: string, nextConfig: FilterConfig) => {
      setFiltersByPage((prev) => {
        const previousCfg = prev[targetId] || DEFAULT_FILTER_CONFIG
        setUndoStack((u) => ({
          ...u,
          [targetId]: [...(u[targetId] || []).slice(-19), previousCfg],
        }))
        setRedoStack((r) => ({ ...r, [targetId]: [] }))
        return { ...prev, [targetId]: nextConfig }
      })
    },
    []
  )

  const updateCurrentFilter = <K extends keyof FilterConfig>(
    key: K,
    value: FilterConfig[K]
  ) => {
    commitFilterChange(currentId, { ...currentFilters, [key]: value })
  }

  const applyPresetToCurrent = (config: FilterConfig) => {
    commitFilterChange(currentId, { ...config })
  }

  const handleUndo = useCallback(() => {
    const stack = undoStack[currentId]
    if (!stack || stack.length === 0) return
    const previous = stack[stack.length - 1]
    setUndoStack((u) => ({ ...u, [currentId]: stack.slice(0, -1) }))
    setRedoStack((r) => ({
      ...r,
      [currentId]: [...(r[currentId] || []), currentFilters],
    }))
    setFiltersByPage((prev) => ({ ...prev, [currentId]: previous }))
  }, [currentId, currentFilters, undoStack])

  const handleRedo = useCallback(() => {
    const stack = redoStack[currentId]
    if (!stack || stack.length === 0) return
    const restored = stack[stack.length - 1]
    setRedoStack((r) => ({ ...r, [currentId]: stack.slice(0, -1) }))
    setUndoStack((u) => ({
      ...u,
      [currentId]: [...(u[currentId] || []), currentFilters],
    }))
    setFiltersByPage((prev) => ({ ...prev, [currentId]: restored }))
  }, [currentId, currentFilters, redoStack])

  const applyCurrentToAllPages = () => {
    setFiltersByPage(() => {
      const next: Record<string, FilterConfig> = {}
      ids.forEach((fileId) => {
        next[fileId] = { ...currentFilters }
      })
      return next
    })
  }

  const resetCurrentFilters = () => {
    commitFilterChange(currentId, { ...DEFAULT_FILTER_CONFIG })
  }

  const handleCropComplete = () => {
    setVersionsByPage((prev) => ({
      ...prev,
      [currentId]: (prev[currentId] || 0) + 1,
    }))
    setMode('enhance')
  }

  // Page Organizer: Reorder, Delete, and Add Page directly inside Studio
  const movePage = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= ids.length) return
    setIds((prev) => {
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const deletePage = (fileId: string) => {
    if (ids.length <= 1) return
    void deleteDocument(fileId)
    setIds((prev) => {
      const next = prev.filter((item) => item !== fileId)
      if (fileId === currentId) {
        setCurrentId(next[0])
      }
      return next
    })
  }

  const handleAddPages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    e.target.value = ''
    if (files.length === 0) return

    setAddingPage(true)
    setError(null)
    try {
      const newIds: string[] = []
      for (const file of files) {
        const newId = await ingestDocumentFile(file)
        newIds.push(newId)
      }
      if (newIds.length > 0) {
        setIds((prev) => [...prev, ...newIds])
        setCurrentId(newIds[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add page')
    } finally {
      setAddingPage(false)
    }
  }

  const handleFinishExport = async () => {
    setProcessing(true)
    setError(null)
    try {
      for (let i = 0; i < ids.length; i++) {
        const fileId = ids[i]
        setProcessingStep(`Rendering ${i + 1}/${ids.length}...`)
        const cfg = filtersByPage[fileId] || DEFAULT_FILTER_CONFIG
        await processDocument(fileId, cfg)
      }

      const encodedTitle = encodeURIComponent(docTitle.trim() || 'Scanned Document')
      router.push(`/result/${ids[0]}?ids=${ids.join(',')}&title=${encodedTitle}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render documents')
      setProcessing(false)
      setProcessingStep('')
    }
  }

  // Keyboard shortcuts for pro studio ergonomics
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null
      return (
        el?.tagName === 'INPUT' ||
        el?.tagName === 'TEXTAREA' ||
        el?.isContentEditable
      )
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) handleRedo()
        else handleUndo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        handleRedo()
        return
      }
      if (e.code === 'Space' && mode === 'enhance') {
        e.preventDefault()
        setPeekingOriginal(true)
        return
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentId(ids[currentIndex - 1])
      } else if (e.key === 'ArrowRight' && currentIndex < ids.length - 1) {
        setCurrentId(ids[currentIndex + 1])
      } else if (e.key.toLowerCase() === 'c') {
        setMode('crop')
      } else if (e.key.toLowerCase() === 'e') {
        setMode('enhance')
      } else if (e.key === '=' || e.key === '+') {
        setZoom((z) => Math.min(240, z + 20))
      } else if (e.key === '-') {
        setZoom((z) => Math.max(60, z - 20))
      } else if (e.key === '0') {
        setZoom(100)
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setPeekingOriginal(false)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [currentIndex, ids, mode, handleUndo, handleRedo])

  return (
    <div className="min-h-screen bg-paper dark:bg-[#0f131d] flex flex-col">
      {/* SINGLE UNIFIED STUDIO COMMAND BAR (no double header) */}
      <div className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1600px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Editable Batch Name */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.push('/#upload-hub')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border hover:border-emeraldScan transition-colors"
              title="Back to Upload Hub"
              aria-label="Back to Upload Hub"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              <Pencil className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                aria-label="Document session title"
                placeholder="Document title..."
                className="bg-transparent font-display text-base sm:text-lg font-bold tracking-tight focus:outline-none focus:ring-1 focus:ring-emeraldScan rounded px-1.5 py-0.5 w-40 sm:w-56 truncate"
              />
              <span className="hidden sm:inline-block rounded-full bg-muted px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-muted-foreground">
                {currentIndex + 1} / {ids.length}
              </span>
            </div>
          </div>

          {/* Center: Mode Switcher + View / History Tools */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Enhance vs Crop Primary Mode Switch */}
            <div className="inline-flex rounded-full border border-border bg-paper dark:bg-[#0f131d] p-0.5">
              <button
                type="button"
                onClick={() => setMode('enhance')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  mode === 'enhance'
                    ? 'bg-[#171c28] text-white dark:bg-emeraldScan dark:text-[#0f131d] shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>Enhance</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('crop')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  mode === 'crop'
                    ? 'bg-[#171c28] text-white dark:bg-emeraldScan dark:text-[#0f131d] shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Crop className="h-3.5 w-3.5" />
                <span>Crop &amp; Straighten</span>
              </button>
            </div>

            {mode === 'enhance' && (
              <>
                <div className="hidden md:inline-flex items-center rounded-lg border border-border bg-background/70">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(60, z - 20))}
                    aria-label="Zoom out"
                    className="p-1.5 hover:text-emeraldScan"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    title="Reset zoom to Fit (0)"
                    className="px-2 font-mono text-[11px] font-bold tabular-nums hover:text-emeraldScan"
                  >
                    {zoom}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(240, z + 20))}
                    aria-label="Zoom in"
                    className="p-1.5 hover:text-emeraldScan"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCompareMode((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    compareMode
                      ? 'border-emeraldScan bg-emeraldScan/15 text-emeraldScan'
                      : 'border-border bg-background/70 hover:border-emeraldScan'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Split Compare</span>
                </button>

                <div className="inline-flex items-center rounded-lg border border-border bg-background/70">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={!canUndo}
                    title="Undo (Ctrl+Z)"
                    aria-label="Undo filter change"
                    className="p-1.5 disabled:opacity-30 hover:text-emeraldScan"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={!canRedo}
                    title="Redo (Ctrl+Shift+Z)"
                    aria-label="Redo filter change"
                    className="p-1.5 border-l border-border disabled:opacity-30 hover:text-emeraldScan"
                  >
                    <Redo2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowShortcuts((s) => !s)}
              title="Keyboard Shortcuts"
              aria-label="Keyboard Shortcuts"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:border-emeraldScan text-muted-foreground"
            >
              <Keyboard className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Right: Scan Again + Theme Toggle + Export CTA */}
          <div className="flex items-center gap-2">
            <Link
              href="/#upload-hub"
              title="Scan Again"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background/70 px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-emeraldScan hover:text-emeraldScan"
            >
              <ScanLine className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Scan Again</span>
            </Link>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle color theme"
              title="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/70 text-foreground transition-colors hover:border-emeraldScan"
            >
              {mounted && theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleFinishExport}
              disabled={processing}
              className="pill-btn h-9 px-4 sm:px-5 bg-emeraldScan text-white text-xs shadow-sm hover:brightness-110 disabled:opacity-60"
            >
              {processing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              <span>
                {processing
                  ? processingStep || 'Rendering...'
                  : `Export (${ids.length} ${ids.length === 1 ? 'Page' : 'Pages'})`}
              </span>
            </button>
          </div>
        </div>

        {/* Inline Shortcuts Cheat-Sheet Strip */}
        {showShortcuts && (
          <div className="border-t border-border bg-muted/60 px-4 py-2">
            <div className="mx-auto max-w-[1600px] flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-mono text-[10px] text-muted-foreground">
              <span><strong>← / →</strong> Switch Page</span>
              <span><strong>E</strong> Enhance</span>
              <span><strong>C</strong> Crop</span>
              <span><strong>Hold Space</strong> Peek Original</span>
              <span><strong>+ / - / 0</strong> Zoom</span>
              <span><strong>Ctrl+Z / Ctrl+Shift+Z</strong> Undo / Redo</span>
            </div>
          </div>
        )}
      </div>

      {/* Inline Error Banner */}
      {error && (
        <div
          role="alert"
          className="mx-auto mt-4 w-full max-w-[1560px] px-4"
        >
          <div className="flex items-center justify-between gap-3 rounded-xl border border-pinkCrop/50 bg-pinkCrop/10 px-4 py-2.5 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-pinkCrop shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="font-mono text-[10px] uppercase underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* MAIN 3-PANE STUDIO WORKSPACE */}
      <div className="mx-auto w-full max-w-[1600px] flex-1 p-4 flex flex-col lg:flex-row gap-4">
        {/* LEFT PANE: Interactive Page Organizer (Thumbnails + Reorder + Add + Delete) */}
        <aside className="w-full lg:w-44 shrink-0 ink-panel p-3 flex flex-col gap-3 lg:max-h-[calc(100vh-5.5rem)]">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Pages ({ids.length})
            </span>
            <button
              type="button"
              onClick={() => addFileInputRef.current?.click()}
              disabled={addingPage}
              className="inline-flex items-center gap-1 rounded-md bg-emeraldScan/15 text-emeraldScan px-2 py-0.5 font-mono text-[10px] font-bold hover:bg-emeraldScan/25 disabled:opacity-50"
            >
              {addingPage ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Plus className="h-3 w-3" />
              )}
              <span>Add</span>
            </button>
            <input
              ref={addFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleAddPages}
              className="hidden"
            />
          </div>

          <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto studio-scroll pb-1 lg:pb-0">
            {ids.map((fileId, idx) => {
              const active = fileId === currentId
              const v = versionsByPage[fileId] || 0
              const badge = getPresetBadge(filtersByPage[fileId] || DEFAULT_FILTER_CONFIG)

              return (
                <div
                  key={fileId}
                  onClick={() => setCurrentId(fileId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setCurrentId(fileId)}
                  className={`group relative shrink-0 w-28 lg:w-full rounded-lg border p-2 transition-all cursor-pointer ${
                    active
                      ? 'border-emeraldScan bg-emeraldScan/10 ring-1 ring-emeraldScan/30'
                      : 'border-border bg-background/60 hover:border-emeraldScan/50'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded bg-white mb-1.5 border border-border/60">
                    <PageThumb fileId={fileId} version={v} pageNumber={idx + 1} />
                    <span className="absolute top-1 left-1 rounded bg-[#171c28]/85 text-white px-1.5 py-0.5 font-mono text-[9px] font-bold">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="absolute bottom-1 right-1 rounded bg-white/90 text-[#171c28] px-1 py-0.5 font-mono text-[8px] font-bold border border-black/10">
                      {badge}
                    </span>
                  </div>

                  {/* Page Reorder & Delete Controls */}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation()
                          movePage(idx, -1)
                        }}
                        aria-label={`Move page ${idx + 1} earlier`}
                        className="p-1 rounded hover:bg-muted disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === ids.length - 1}
                        onClick={(e) => {
                          e.stopPropagation()
                          movePage(idx, 1)
                        }}
                        aria-label={`Move page ${idx + 1} later`}
                        className="p-1 rounded hover:bg-muted disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>

                    {ids.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          deletePage(fileId)
                        }}
                        aria-label={`Delete page ${idx + 1}`}
                        className="p-1 rounded text-muted-foreground hover:text-pinkCrop hover:bg-pinkCrop/10"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </aside>

        {/* CENTER + RIGHT AREA */}
        {mode === 'crop' ? (
          <div className="flex-1 flex">
            <CropTool
              id={currentId}
              version={currentVersion}
              onCropComplete={handleCropComplete}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col lg:flex-row gap-4 min-w-0">
            {/* BIG CENTER DOCUMENT PREVIEW STAGE */}
            <div className="flex-1 flex flex-col rounded-xl border border-border bg-[#e9edf1]/70 dark:bg-[#0b0e16] min-h-[480px] lg:max-h-[calc(100vh-5.5rem)] overflow-hidden relative">
              <StagePreview
                id={currentId}
                version={currentVersion}
                alt={`Document page ${currentIndex + 1}`}
                filters={currentFilters}
                zoom={zoom}
                compareMode={compareMode}
                peekingOriginal={peekingOriginal}
              />

              {/* Subtle Bottom Floating Page Switcher Pill */}
              <div className="border-t border-border bg-card/90 backdrop-blur px-4 py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-emeraldScan" />
                  <span>Live 60 FPS Preview • Hold Space to peek original</span>
                </div>
                {ids.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentId(ids[currentIndex - 1])}
                      className="p-1 rounded border border-border disabled:opacity-30 hover:border-emeraldScan"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-mono text-[11px] font-bold px-1.5">
                      {currentIndex + 1} / {ids.length}
                    </span>
                    <button
                      type="button"
                      disabled={currentIndex === ids.length - 1}
                      onClick={() => setCurrentId(ids[currentIndex + 1])}
                      className="p-1 rounded border border-border disabled:opacity-30 hover:border-emeraldScan"
                      aria-label="Next page"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT CALM INSPECTOR PANEL */}
            <aside className="w-full lg:w-[320px] shrink-0 ink-panel p-5 lg:max-h-[calc(100vh-9.5rem)] overflow-y-auto studio-scroll">
              <EditControls
                pageCount={ids.length}
                filters={currentFilters}
                onUpdateFilter={updateCurrentFilter}
                onApplyPreset={applyPresetToCurrent}
                onApplyToAllPages={applyCurrentToAllPages}
                onResetPage={resetCurrentFilters}
              />
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
