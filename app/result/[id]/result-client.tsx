'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  CheckCircle2,
  Layers,
  ExternalLink,
  Sliders,
  ScanLine,
  Sun,
  Moon,
  Loader2,
} from 'lucide-react'
import { DownloadButton } from '@/components/download-button'
import { useDocumentUrl } from '@/lib/use-document-url'

function ResultPageCard({ fileId, index }: { fileId: string; index: number }) {
  const { url, loading, missing } = useDocumentUrl(fileId, 'processed', 0)

  return (
    <article className="ink-panel ink-shadow p-4 flex flex-col justify-between group">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-paper dark:bg-[#0b0e16] border border-border flex items-center justify-center">
        {loading ? (
          <Loader2 className="h-7 w-7 animate-spin text-emeraldScan" />
        ) : missing || !url ? (
          <div className="p-6 text-center space-y-2 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Session expired or cleared</p>
            <p>Click Scan Again to upload new pages.</p>
          </div>
        ) : (
          <img
            src={url}
            alt={`Processed Scan Page ${index + 1}`}
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        <span className="absolute top-3 left-3 rounded bg-[#171c28]/85 text-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest">
          Page {index + 1}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground">PNG</span>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="modulo-link inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-foreground"
          >
            <span>View Full</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  )
}

export function ResultClient({ id }: { id: string }) {
  const searchParams = useSearchParams()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const idsString = searchParams.get('ids')
  const ids = idsString ? idsString.split(',').filter(Boolean) : [id]
  const docTitle = searchParams.get('title') || 'Scanned Document'
  const encodedTitle = encodeURIComponent(docTitle)

  return (
    <div className="min-h-screen bg-paper dark:bg-[#0f131d] flex flex-col">
      {/* Single Clean Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldScan/12 text-emeraldScan px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider shrink-0">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Ready</span>
            </span>
            <h1 className="font-display text-base sm:text-lg font-black uppercase tracking-tight truncate">
              {docTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/edit/${ids[0]}?ids=${ids.join(',')}&title=${encodedTitle}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background/70 px-3.5 text-xs font-semibold hover:border-emeraldScan transition-colors"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Edit</span>
            </Link>
            <Link
              href="/#upload-hub"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emeraldScan text-white px-4 text-xs font-bold uppercase tracking-wider hover:brightness-110 transition-all"
            >
              <ScanLine className="h-3.5 w-3.5" />
              <span>Scan Again</span>
            </Link>
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/70 text-foreground hover:border-emeraldScan transition-colors"
            >
              {mounted && theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-[1360px] flex-1 px-4 sm:px-6 lg:px-10 py-8 md:py-10">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {ids.map((fileId, index) => (
              <ResultPageCard key={fileId} fileId={fileId} index={index} />
            ))}
          </div>

          {/* Sticky Export Sidebar */}
          <aside className="xl:col-span-4 xl:sticky xl:top-20">
            <div className="ink-panel ink-shadow p-6 space-y-6">
              <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emeraldScan">
                    Export
                  </p>
                  <h2 className="font-display text-2xl font-black uppercase tracking-tight">
                    Download Files
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 rounded-lg bg-emeraldScan/15 text-emeraldScan px-2.5 py-1 font-mono text-xs font-black">
                  <Layers className="h-3.5 w-3.5" />
                  <span>{ids.length}</span>
                </div>
              </div>

              <DownloadButton ids={ids} docTitle={docTitle} />

              <p className="text-xs text-muted-foreground border-t border-border pt-4">
                Processed privately in your browser — files never leave your device.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
