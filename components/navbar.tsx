'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Moon, Sun, ArrowUpRight, Menu, X } from 'lucide-react'
import { useTheme } from 'next-themes'

const NAV_LINKS = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: '3D Optical', href: '#manifesto' },
  { label: 'Presets', href: '#presets' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'FAQ', href: '#faq' },
]

export function Navbar() {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const isLanding = pathname === '/'

  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Auto-hide header when scrolling down on landing page
  useEffect(() => {
    if (!isLanding) return
    let lastY = window.scrollY
    let upAccum = 0

    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY
      lastY = y

      if (menuOpen || y < 120) {
        setHidden(false)
        upAccum = 0
        return
      }
      if (delta > 0) {
        upAccum = 0
        setHidden(true)
      } else if (delta < 0) {
        upAccum -= delta
        if (upAccum > 8) setHidden(false)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isLanding, menuOpen])

  // Landing-only navbar: Studio (/edit) and Result (/result) use their own single command header
  if (!isLanding) return null

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <header
      className={`site-head sticky top-0 z-40 h-16 border-b border-border bg-paper/95 dark:bg-[#0f131d]/95 backdrop-blur-md ${
        hidden ? 'is-hidden' : ''
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="group flex items-center gap-3"
          aria-label="CamScanner home"
        >
          <span className="flex items-center gap-0.5" aria-hidden="true">
            <span className="block h-5 w-5 rounded-tl-full bg-emeraldScan transition-transform duration-300 group-hover:-rotate-90" />
            <span className="block h-5 w-5 rounded-full bg-[#171c28] dark:bg-white/85 transition-transform duration-300 group-hover:scale-90" />
          </span>
          <span className="font-display text-xl font-black uppercase tracking-tight text-foreground">
            camscanner
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="modulo-link text-sm text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-emeraldScan active:scale-95"
          >
            {mounted && theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <a
            href="#upload-hub"
            className="pill-btn h-9 px-5 bg-emeraldScan text-white text-xs hover:brightness-110"
          >
            <span>Scan Now</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-b border-border bg-paper dark:bg-[#0f131d] text-foreground px-6 py-5 space-y-3">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block font-display text-2xl font-black uppercase tracking-tight"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}
