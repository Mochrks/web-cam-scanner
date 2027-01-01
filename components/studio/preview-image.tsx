'use client'

import { useMemo, useState } from 'react'
import { Columns2 } from 'lucide-react'
import type { FilterConfig } from '@/lib/scanner-presets'

interface PreviewImageProps {
  src: string
  alt: string
  filters: FilterConfig
  zoom: number
  compareMode: boolean
  peekingOriginal: boolean
}

export function PreviewImage({
  src,
  alt,
  filters,
  zoom,
  compareMode,
  peekingOriginal,
}: PreviewImageProps) {
  const [splitPercent, setSplitPercent] = useState(50)

  const cssFilter = useMemo(() => {
    if (peekingOriginal) return 'none'
    const b = Math.max(0.05, 1 + filters.brightness / 100)
    const c = Math.max(0, 1 + filters.contrast / 100)
    const s = Math.max(0, 1 + filters.saturation / 100)
    const g = filters.isColor ? 0 : 1
    const inv = filters.invert ? 1 : 0
    const sep = filters.sepia / 100

    return `brightness(${b}) contrast(${c}) saturate(${s}) grayscale(${g}) hue-rotate(${filters.hueRotate}deg) invert(${inv}) sepia(${sep})`
  }, [filters, peekingOriginal])

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-auto studio-scroll p-4 sm:p-6">
      <div
        className="relative inline-flex items-center justify-center transition-transform duration-150 ease-out origin-center select-none"
        style={{ transform: `scale(${zoom / 100})` }}
      >
        {/* Main Enhanced Image */}
        <img
          src={src}
          alt={alt}
          style={{ filter: cssFilter }}
          className="max-h-[68vh] w-auto max-w-full object-contain rounded-md border border-border bg-white shadow-[0_14px_38px_-14px_rgba(23,28,40,0.28)]"
          draggable={false}
        />

        {/* Peeking Original Indicator (Space hold) */}
        {peekingOriginal && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#171c28]/90 text-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest shadow">
            Original Preview (Release Space)
          </span>
        )}

        {/* Interactive Before / After Split Overlay */}
        {compareMode && !peekingOriginal && (
          <>
            <img
              src={src}
              alt={`${alt} original`}
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain rounded-md"
              draggable={false}
            />
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-emeraldScan shadow-[0_0_10px_rgba(15,157,110,0.75)]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-emeraldScan text-white shadow-md">
                <Columns2 className="h-3.5 w-3.5" />
              </div>
            </div>

            <input
              type="range"
              min={5}
              max={95}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              aria-label="Before and after split divider"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />

            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#171c28]/85 text-white px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider">
              Before
            </span>
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-emeraldScan text-white px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider">
              After
            </span>
          </>
        )}
      </div>
    </div>
  )
}
