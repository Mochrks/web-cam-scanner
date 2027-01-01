'use client'

import { useEffect, useRef, useState } from 'react'
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Reliable ScrollTrigger sync via official lenis/react hook so every smooth scroll
 * frame immediately updates GSAP without relying on mount-time ref timing.
 */
function LenisScrollTriggerBridge() {
  useLenis(() => {
    ScrollTrigger.update()
  })
  return null
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const lenisRef = useRef<LenisRef>(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    if (mq.matches) return

    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]')
      if (!target) return
      const href = target.getAttribute('href')
      if (!href || href.length < 2) return
      const dest = document.querySelector(href)
      if (!dest) return
      e.preventDefault()
      lenisRef.current?.lenis?.scrollTo(dest as HTMLElement, { duration: 1.2 })
    }
    document.addEventListener('click', onAnchorClick)

    const onLoad = () => ScrollTrigger.refresh()
    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    window.addEventListener('resize', onResize)

    return () => {
      gsap.ticker.remove(update)
      document.removeEventListener('click', onAnchorClick)
      window.removeEventListener('load', onLoad)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  if (reducedMotion) {
    return <>{children}</>
  }

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.9,
      }}
    >
      <LenisScrollTriggerBridge />
      {children}
    </ReactLenis>
  )
}
