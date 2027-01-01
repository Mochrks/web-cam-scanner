'use client'

import { useState } from 'react'
import { Plus, Minus, ArrowUpRight } from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const PRINCIPLES = [
  {
    title: 'Instant Start',
    desc: 'No account needed. Drop up to 20 pages and get print-ready documents in seconds.',
    bg: 'var(--scan-emerald)',
    shape: 'rounded-tl-full',
  },
  {
    title: 'Precision Framing',
    desc: 'Drag four corners with mouse or touch, snap to A4 or ID ratios, and rotate freely.',
    bg: 'var(--optic-sky)',
    shape: 'rounded-t-full',
  },
  {
    title: 'Private by Default',
    desc: 'Temporary session files are automatically removed after two hours.',
    bg: 'var(--signal-amber)',
    shape: 'rounded-full',
  },
]

const CAPABILITIES = [
  {
    title: 'Multi-Page Batch Upload',
    tag: 'Up to 20 Pages',
    summary:
      'Upload lecture notes, receipts, or contracts together with live thumbnails and safe retry per page.',
  },
  {
    title: 'Corner Crop & Rotate',
    tag: 'Touch & Mouse',
    summary:
      'Adjust document edges on a full-stage canvas with A4/ID ratio presets, ±90° rotation, and instant restore.',
  },
  {
    title: 'Smart Optical Presets',
    tag: '6 Presets',
    summary:
      'Fine-tune contrast, brightness, and sharpness with split Before/After compare, zoom, and Undo/Redo.',
  },
  {
    title: 'Multi-Format Export',
    tag: 'PDF • ZIP • PNG • JPG',
    summary:
      'Name your document batch and export a single A4 PDF, ZIP bundle, lossless PNGs, or compact JPGs.',
  },
]

export function CapabilitiesPills() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggleRow = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx))
    requestAnimationFrame(() => ScrollTrigger.refresh())
    setTimeout(() => ScrollTrigger.refresh(), 160)
  }

  return (
    <div>
      {/* STAGE 1 (z-0 calm paper): Left readable text + Right clean frame for 3D Scanner */}
      <section
        id="philosophy"
        data-stage="philosophy"
        className="relative z-0 bg-paper dark:bg-[#0f131d] border-t border-border py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 relative z-20 space-y-8">
              <div>
                <h2
                  data-split-reveal
                  className="font-display text-3xl sm:text-5xl font-black leading-[1.04] tracking-tight text-foreground"
                >
                  Clean geometry, crisp contrast, and zero clutter.
                </h2>
              </div>

              <ul className="space-y-5">
                {PRINCIPLES.map((p, i) => (
                  <li
                    key={p.title}
                    data-reveal
                    className="flex items-start gap-4 border-t border-border pt-5"
                  >
                    <div
                      data-turn={i % 2 === 0 ? '1' : '-1'}
                      className="h-9 w-9 shrink-0 rounded-lg bg-[#171c28] dark:bg-white/10 p-1.5 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <span
                        className={`block h-full w-full ${p.shape}`}
                        style={{ backgroundColor: p.bg }}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-black uppercase tracking-tight mb-0.5">
                        {p.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {p.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* RIGHT 6 COLS: Clean Open Frame for Fixed z-10 3D Scanner */}
            <div className="lg:col-span-6 relative z-0 min-h-[380px] lg:min-h-[520px] rounded-2xl border border-dashed border-ink/15 dark:border-white/12" />
          </div>
        </div>
      </section>

      {/* STAGE 2 (z-20 CALM COOL STONE) */}
      <section
        id="capabilities"
        data-stage="capabilities"
        className="relative z-20 bg-[#e9edf1] dark:bg-[#141926] text-foreground border-t border-border py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-4xl sm:text-6xl font-black uppercase leading-[0.92] tracking-tight">
                EVERYTHING YOU NEED
                <br />
                FOR CLEAN SCANS
              </h2>
            </div>
            <p className="lg:col-span-5 text-base text-muted-foreground font-medium leading-relaxed max-w-md">
              Built for everyday documents—fast to upload, simple to adjust, ready to share.
            </p>
          </div>

          <ul data-grow-list className="space-y-3.5">
            {CAPABILITIES.map((cap, idx) => {
              const isOpen = openIndex === idx
              return (
                <li key={cap.title} className="c-item">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleRow(idx)}
                    className={`c-row w-full text-left flex items-center justify-between gap-4 px-6 sm:px-8 py-5 rounded-full border transition-all duration-300 ${
                      isOpen
                        ? 'border-[#171c28] bg-[#171c28] text-white dark:border-emeraldScan dark:bg-emeraldScan dark:text-[#0f131d]'
                        : 'border-border bg-card text-foreground hover:border-emeraldScan'
                    }`}
                  >
                    <span className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight">
                      {cap.title}
                    </span>

                    <div className="flex items-center gap-4">
                      <span className="hidden sm:inline-block rounded-full border border-current/20 px-3 py-1 font-mono text-[11px] font-bold uppercase opacity-80">
                        {cap.tag}
                      </span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${
                          isOpen
                            ? 'bg-emeraldScan text-white dark:bg-[#0f131d] dark:text-white'
                            : 'bg-emeraldScan/15 text-emeraldScan'
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-3 rounded-2xl border border-border bg-card text-card-foreground px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                      <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed max-w-2xl">
                        {cap.summary}
                      </p>
                      <a
                        href="#upload-hub"
                        className="pill-btn h-10 px-5 bg-emeraldScan text-white text-xs shrink-0 hover:brightness-110"
                      >
                        <span>Try Now</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </div>
  )
}
