'use client'

import { ArrowUpRight, Layers } from 'lucide-react'

export function HeroModulo() {
  return (
    <section
      id="hero"
      data-stage="hero"
      className="hero-section relative z-0 min-h-[calc(100vh-4rem)] bg-paper dark:bg-[#0f131d] flex items-center py-6 sm:py-8 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Clean Architectural Poster Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#171c28]/15 dark:border-white/15 bg-[#171c28] shadow-[0_24px_60px_-24px_rgba(23,28,40,0.28)] overflow-hidden">
          {/* LEFT 6 COLS (z-0): Dedicated Dark Slate Stage Window for Fixed z-10 3D Scanner */}
          <div className="lg:col-span-6 relative z-0 min-h-[360px] sm:min-h-[450px] lg:min-h-[520px] bg-[#171c28] overflow-hidden flex flex-col justify-between p-6">
            <div
              className="pointer-events-none absolute inset-0 opacity-12"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
              aria-hidden="true"
            />

            <div className="relative z-20 flex items-start justify-end">
              <div className="hero-tile-group grid grid-cols-2 w-10 h-10 opacity-85" aria-hidden="true">
                <span className="hero-tile bg-emeraldScan rounded-tl-full block" />
                <span className="hero-tile bg-white/20 rounded-tr-full block" />
                <span className="hero-tile bg-white/10 rounded-bl-full block" />
                <span className="hero-tile bg-amberSignal rounded-br-full block" />
              </div>
            </div>

            <div className="relative z-20 flex items-end justify-between text-white/60 text-xs">
              <span>Scroll to explore</span>
            </div>
          </div>

          {/* RIGHT 6 COLS (z-20 SOLID): Calm Warm-Stone Pills + Crisp Paper Editorial Panel */}
          <div className="lg:col-span-6 relative z-20 flex flex-col border-t lg:border-t-0 lg:border-l border-white/10">
            <div className="bg-[#e8ecee] dark:bg-[#1e2638] p-5 sm:p-6 flex flex-col gap-2.5 overflow-hidden border-b border-[#171c28]/10 dark:border-white/10">
              <div className="hero-pill h-4 sm:h-5 w-[80%] rounded-full bg-[#171c28]/85 dark:bg-white/25" />
              <div className="hero-pill h-4 sm:h-5 w-[64%] rounded-full bg-emeraldScan/85" />
              <div className="hero-pill h-4 sm:h-5 w-[88%] rounded-full bg-[#171c28]/20 dark:bg-white/10" />
            </div>

            <div className="flex-1 bg-white dark:bg-[#161c2a] text-[#171c28] dark:text-[#eef2f6] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-black uppercase leading-[0.98] tracking-tight mb-4">
                  SCAN, CROP &amp; EXPORT
                  <br />
                  IN YOUR BROWSER
                </p>
                <p className="text-base sm:text-[17px] font-normal leading-relaxed max-w-[42ch] text-muted-foreground">
                  Drop document photos, align corners cleanly, apply sharp presets, and
                  download PDF, ZIP, PNG, or JPG in seconds.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#upload-hub"
                  className="pill-btn h-12 px-7 bg-emeraldScan text-white text-sm shadow-sm hover:brightness-110"
                >
                  <Layers className="h-4 w-4" />
                  <span>Start Scanning</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#capabilities"
                  className="modulo-link text-sm font-bold uppercase tracking-wider text-foreground/80 hover:text-foreground"
                >
                  How It Works
                </a>
              </div>
            </div>
          </div>

          {/* BOTTOM FULL-WIDTH MATTE SLATE BAND (z-20 SOLID): Giant Display Wordmark */}
          <div className="lg:col-span-12 relative z-20 bg-[#171c28] text-white border-t border-white/10 overflow-hidden py-4 sm:py-5 px-6 sm:px-10 flex items-end justify-between">
            <div
              className="hidden sm:block h-16 w-16 lg:h-20 lg:w-20 rounded-tr-full bg-emeraldScan shrink-0 mr-6"
              aria-hidden="true"
            />
            <h1 className="hero-big-title font-display font-black uppercase leading-[0.82] tracking-[-0.02em] text-[clamp(3.2rem,9.2vw,8rem)] whitespace-nowrap select-none text-white/95">
              SCANNER
            </h1>
          </div>
        </div>
      </div>

      {/* Subtle curtain shade as Stage 1 rises */}
      <div
        className="hero-shade pointer-events-none absolute inset-0 bg-[#171c28] opacity-0 z-20"
        aria-hidden="true"
      />
    </section>
  )
}
