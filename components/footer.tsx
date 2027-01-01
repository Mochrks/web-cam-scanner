'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Footer() {
  const pathname = usePathname()

  // Show footer strictly on the landing page; keep Studio (/edit) & Result (/result) full-canvas
  if (pathname !== '/') return null

  return (
    <footer className="relative z-20 border-t border-border bg-paper dark:bg-[#0f131d] text-foreground">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <span className="flex items-center gap-0.5" aria-hidden="true">
                <span className="block h-5 w-5 rounded-tl-full bg-emeraldScan" />
                <span className="block h-5 w-5 rounded-full bg-[#171c28] dark:bg-white/85" />
              </span>
              <span className="font-display text-xl font-black uppercase tracking-tight">
                camscanner
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              Fast browser document scanner. Crop, enhance, and export clean PDF, ZIP, PNG, or JPG without signing up.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <p className="font-mono text-xs font-bold uppercase tracking-widest opacity-60">
              Navigate
            </p>
            <div className="flex flex-col items-start gap-1.5">
              <a href="/#capabilities" className="modulo-link text-sm">
                Capabilities
              </a>
              <a href="/#presets" className="modulo-link text-sm">
                Presets
              </a>
              <a href="/#upload-hub" className="modulo-link text-sm">
                Start Scanning
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm">
            <p className="font-mono text-xs font-bold uppercase tracking-widest opacity-60">
              Creator
            </p>
            <div className="flex flex-col items-start gap-1.5">
              <a
                href="https://github.com/mochrks"
                target="_blank"
                rel="noopener noreferrer"
                className="modulo-link text-sm"
              >
                Created by @mochrks
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-ink/15 dark:border-white/10 pt-6 text-xs font-mono opacity-65">
          <p>&copy; {new Date().getFullYear()} CamScanner Studio. All rights reserved.</p>
          <p>Private Browser Document Scanner</p>
        </div>
      </div>

      {/* Signature 4-Ink Accent Bar */}
      <div className="foot-inks grid grid-cols-4 h-2.5 sm:h-3 w-full" aria-hidden="true">
        <i className="block bg-emeraldScan origin-bottom" />
        <i className="block bg-skyOptic origin-bottom" />
        <i className="block bg-amberSignal origin-bottom" />
        <i className="block bg-[#171c28] dark:bg-white/25 origin-bottom" />
      </div>
    </footer>
  )
}
