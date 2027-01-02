'use client'

import { useRef } from 'react'
import dynamic from 'next/dynamic'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Upload } from 'lucide-react'
import { SmoothScrollProvider } from './smooth-scroll-provider'
import { HeroModulo } from './hero-modulo'
import { CapabilitiesPills } from './capabilities-pills'
import { ManifestoInterlude } from './manifesto-interlude'
import { PresetsAndMosaic } from './presets-and-mosaic'
import { WorkflowAndMetrics } from './workflow-and-metrics'
import { FaqAndUpload } from './faq-and-upload'
import {
  INITIAL_SCANNER_STATE,
  resetScannerSceneState,
  scannerSceneState,
} from '@/components/three/scene-state'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Dynamic client-only 3D canvas keeps Three.js completely out of /edit and /result bundles
const ScannerCanvas = dynamic(
  () => import('@/components/three/scanner-canvas').then((m) => m.ScannerCanvas),
  { ssr: false }
)

export function LandingExperience() {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      resetScannerSceneState()

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
      if (reduceMotion) return

      // -----------------------------------------------------------------------
      // ACT 1: HERO (LEFT STAGE) -> PHILOSOPHY (RIGHT STAGE LENS ORBIT + PIN LOCK)
      // scrub: true keeps GSAP locked 1:1 with Lenis while R3F useFrame damps 3D smoothly.
      // -----------------------------------------------------------------------
      const pills = gsap.utils.toArray<HTMLElement>('.hero-pill')
      const idleLoops: gsap.core.Tween[] = []
      pills.forEach((pill, i) => {
        idleLoops.push(
          gsap.fromTo(
            pill,
            { xPercent: i % 2 ? 10 : 0 },
            {
              xPercent: i % 2 ? 0 : 10,
              duration: 3.4 + i * 0.45,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
              delay: i * 0.4,
            }
          )
        )
      })

      gsap
        .timeline({
          defaults: { ease: 'power1.inOut' },
          scrollTrigger: {
            trigger: '#philosophy',
            start: 'top 95%',
            end: 'top 15%',
            scrub: true,
            invalidateOnRefresh: true,
            onToggle: (self) =>
              idleLoops.forEach((tw) =>
                self.isActive || self.progress < 1 ? tw.play() : tw.pause()
              ),
          },
        })
        .to('.hero-tile', { rotation: 90, stagger: 0.06, duration: 0.6 }, 0)
        .to('.hero-big-title', { xPercent: -5, duration: 1 }, 0)
        .to('.hero-shade', { opacity: 0.42, duration: 0.65 }, 0.35)
        .fromTo(
          scannerSceneState,
          {
            camX: INITIAL_SCANNER_STATE.camX,
            camY: INITIAL_SCANNER_STATE.camY,
            camZ: INITIAL_SCANNER_STATE.camZ,
            lookX: INITIAL_SCANNER_STATE.lookX,
            lookY: INITIAL_SCANNER_STATE.lookY,
            rigPosX: INITIAL_SCANNER_STATE.rigPosX,
            rigPosY: INITIAL_SCANNER_STATE.rigPosY,
            rigRotX: INITIAL_SCANNER_STATE.rigRotX,
            rigRotY: INITIAL_SCANNER_STATE.rigRotY,
            cornerLock: INITIAL_SCANNER_STATE.cornerLock,
            gantryPos: INITIAL_SCANNER_STATE.gantryPos,
            scanReveal: INITIAL_SCANNER_STATE.scanReveal,
            laserPower: INITIAL_SCANNER_STATE.laserPower,
            lensSpin: INITIAL_SCANNER_STATE.lensSpin,
            canvasOpacity: 1,
          },
          {
            camX: -1.85,
            camY: 3.1,
            camZ: 4.55,
            lookX: 0.0,
            lookY: 0.0,
            rigPosX: 1.18,
            rigPosY: 0.0,
            rigRotX: 0.14,
            rigRotY: 0.38,
            cornerLock: 1.0,
            gantryPos: -0.35,
            scanReveal: 0.42,
            laserPower: 0.72,
            lensSpin: 1.6,
            canvasOpacity: 1,
            duration: 1,
          },
          0
        )

      // Philosophy text reveals & rotating Bauhaus tiles
      gsap.from('[data-split-reveal]', {
        y: 36,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#philosophy',
          start: 'top 82%',
          once: true,
        },
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el, i) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          delay: i * 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-turn]').forEach((tile) => {
        const dir = Number(tile.dataset.turn || 1)
        gsap.fromTo(
          tile,
          { rotation: -90 * dir },
          {
            rotation: 0,
            duration: 0.9,
            ease: 'back.out(1.5)',
            scrollTrigger: {
              trigger: tile,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          }
        )
      })

      // -----------------------------------------------------------------------
      // ACT 2: CAPABILITIES (SOLID COOL STONE z-20 — PRE-CENTER 3D RIG BEFORE MANIFESTO)
      // Ends at 'bottom 95%' (well before #manifesto top hits viewport top) -> ZERO trigger conflict!
      // -----------------------------------------------------------------------
      const pillRows = gsap.utils.toArray<HTMLElement>('[data-grow-list] .c-row')
      if (pillRows.length) {
        gsap.fromTo(
          pillRows,
          {
            clipPath: (_i, el: HTMLElement) =>
              `inset(0 ${Math.max(0, el.offsetWidth - el.offsetHeight)}px 0 0 round ${el.offsetHeight / 2}px)`,
          },
          {
            clipPath: (_i, el: HTMLElement) =>
              `inset(0 0px 0 0 round ${el.offsetHeight / 2}px)`,
            ease: 'power1.inOut',
            stagger: 0.12,
            scrollTrigger: {
              trigger: '[data-grow-list]',
              start: 'top 84%',
              end: 'bottom 74%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        )
      }

      // Smoothly fade out & re-center 3D rig behind solid #capabilities so CRISP never crosses it on entry
      gsap.fromTo(
        scannerSceneState,
        {
          camX: -1.85,
          camY: 3.1,
          camZ: 4.55,
          lookX: 0.0,
          lookY: 0.0,
          rigPosX: 1.18,
          rigPosY: 0.0,
          rigRotX: 0.14,
          rigRotY: 0.38,
          gantryPos: -0.35,
          scanReveal: 0.42,
          explode: 0.0,
          outputFan: 0.0,
          laserPower: 0.72,
          canvasOpacity: 1,
        },
        {
          camX: 0.25,
          camY: 2.25,
          camZ: 6.1,
          lookX: 0.0,
          lookY: 0.0,
          rigPosX: 0.0,
          rigPosY: -0.18,
          rigRotX: 0.14,
          rigRotY: -0.3,
          gantryPos: -0.9,
          scanReveal: 0.06,
          explode: 0.0,
          outputFan: 0.0,
          laserPower: 0.0,
          canvasOpacity: 0,
          ease: 'power1.inOut',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#capabilities',
            start: 'top 65%',
            end: 'top 10%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      )

      // -----------------------------------------------------------------------
      // ACT 3: MANIFESTO (DEEP SLATE z-0 — CLEAN ENTRANCE, EXPLODED SHOW & CLEAN PRE-UNPIN EXIT)
      // 3D rig fades IN only after CRISP settles at top, and fades OUT before sticky unpins!
      // -----------------------------------------------------------------------
      const mfTl = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: '#manifesto',
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      const spreadUnit = window.innerWidth < 900 ? 44 : 32
      mfTl
        // Phase 3A (0.00 -> 0.14): Smoothly materialize centered 3D rig + side callouts once CRISP is pinned
        .fromTo(
          '.mf-side-l',
          { opacity: 0, x: -28 },
          { opacity: 1, x: 0, stagger: 0.06, duration: 0.18 },
          0.08
        )
        .fromTo(
          '.mf-side-r',
          { opacity: 0, x: 28 },
          { opacity: 1, x: 0, stagger: 0.06, duration: 0.18 },
          0.1
        )
        .fromTo(
          '.mf-ring',
          { scale: 0.88, opacity: 0 },
          { scale: 1.04, opacity: 1, stagger: 0.05, duration: 0.28 },
          0.04
        )
        .fromTo(
          '.mf-caption',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.16 },
          0.12
        )
        .fromTo(
          '.mf-progress-bar',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.72 },
          0.06
        )
        .fromTo(
          scannerSceneState,
          {
            camX: 0.25,
            camY: 2.25,
            camZ: 6.1,
            lookX: 0.0,
            lookY: 0.0,
            rigPosX: 0.0,
            rigPosY: -0.18,
            rigRotX: 0.14,
            rigRotY: -0.3,
            explode: 0.0,
            gantryPos: -0.9,
            laserPower: 0.0,
            scanReveal: 0.06,
            outputFan: 0.0,
            lensSpin: 1.6,
            canvasOpacity: 0,
          },
          {
            camX: 0.25,
            camY: 2.18,
            camZ: 5.15,
            lookX: 0.0,
            lookY: 0.0,
            rigPosX: 0.0,
            rigPosY: -0.02,
            rigRotX: 0.14,
            rigRotY: -0.3,
            laserPower: 0.75,
            canvasOpacity: 1,
            immediateRender: false,
            duration: 0.14,
          },
          0
        )
        // Phase 3B (0.14 -> 0.56): Tonal CRISP echo spread + 3D Exploded Optical Assembly + Laser Pass
        .fromTo('.mf-echo-1', { yPercent: 0, xPercent: 0 }, { yPercent: spreadUnit * 0.55, xPercent: 0.8, duration: 0.38 }, 0.1)
        .fromTo('.mf-echo-2', { yPercent: 0, xPercent: 0 }, { yPercent: spreadUnit * 1.1, xPercent: -0.8, duration: 0.38 }, 0.14)
        .fromTo('.mf-echo-3', { yPercent: 0, xPercent: 0 }, { yPercent: spreadUnit * 1.65, xPercent: 0.8, duration: 0.38 }, 0.18)
        .fromTo(
          scannerSceneState,
          {
            camX: 0.25,
            camY: 2.18,
            camZ: 5.15,
            lookY: 0.0,
            rigRotY: -0.3,
            explode: 0.0,
            gantryPos: -0.9,
            laserPower: 0.75,
            scanReveal: 0.06,
            outputFan: 0.0,
            lensSpin: 1.6,
          },
          {
            camX: 2.0,
            camY: 1.98,
            camZ: 5.05,
            lookY: 0.04,
            rigRotY: -0.52,
            explode: 0.86,
            gantryPos: 0.9,
            laserPower: 1.0,
            scanReveal: 0.98,
            outputFan: 0.75,
            lensSpin: 4.0,
            immediateRender: false,
            duration: 0.42,
          },
          0.14
        )
        // Phase 3C (0.56 -> 0.76): Smooth re-assembly hold
        .to(
          ['.mf-echo-1', '.mf-echo-2', '.mf-echo-3'],
          { yPercent: (i) => (i + 1) * 10, xPercent: 0, duration: 0.2 },
          0.56
        )
        .fromTo(
          scannerSceneState,
          {
            explode: 0.86,
            outputFan: 0.75,
            laserPower: 1.0,
            rigRotY: -0.52,
          },
          {
            explode: 0.12,
            outputFan: 1.0,
            laserPower: 0.55,
            rigRotY: -0.38,
            immediateRender: false,
            duration: 0.2,
          },
          0.56
        )
        // Phase 3D (0.80 -> 0.97): Graceful exit BEFORE sticky unpins -> impossible to collide with #presets!
        .fromTo(
          ['.mf-caption', '.mf-side-l', '.mf-side-r', '.mf-ring'],
          { opacity: 1 },
          { opacity: 0, immediateRender: false, duration: 0.14 },
          0.8
        )
        .fromTo(
          scannerSceneState,
          {
            rigPosY: -0.02,
            camZ: 5.05,
            laserPower: 0.55,
            canvasOpacity: 1,
          },
          {
            rigPosY: 0.38,
            camZ: 6.3,
            laserPower: 0.0,
            canvasOpacity: 0,
            immediateRender: false,
            duration: 0.17,
          },
          0.8
        )

      // -----------------------------------------------------------------------
      // STAGE 4: DIRECTIONAL MOSAIC + 2-PASS RISOGRAPH PRESETS (SOLID PAPER z-20)
      // -----------------------------------------------------------------------
      const dirMap: Record<string, [number, number]> = {
        l: [-36, 0],
        r: [36, 0],
        u: [0, -36],
        d: [0, 36],
      }
      const mosaicItems = gsap.utils.toArray<HTMLElement>('.w-grid .w-it')
      if (mosaicItems.length) {
        const mosaicTl = gsap.timeline({
          defaults: { ease: 'power2.out', duration: 0.6 },
          scrollTrigger: {
            trigger: '.w-grid',
            start: 'top 88%',
            end: 'center 56%',
            scrub: true,
          },
        })
        mosaicItems.forEach((item, i) => {
          const [dx, dy] = dirMap[item.dataset.from || 'd'] || [0, 36]
          mosaicTl.from(item, { xPercent: dx, yPercent: dy, autoAlpha: 0 }, i * 0.05)
          const shape = item.querySelector('.w-shape')
          if (shape) {
            mosaicTl.from(shape, { rotation: (dx || dy) * 2.5 }, i * 0.05)
          }
        })
      }

      const risoPlates = gsap.utils.toArray<HTMLElement>('[data-print-grid] .riso-plate')
      if (risoPlates.length) {
        gsap.set(risoPlates, { clipPath: 'inset(0% 100% 0% 0%)' })
        gsap.set('[data-print-grid] .riso-sheet', {
          clipPath: 'inset(0% 0% 100% 0%)',
          x: 12,
        })
        ScrollTrigger.batch(risoPlates, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            batch.forEach((plate, i) => {
              const sheet = plate.querySelector('.riso-sheet')
              const tl = gsap.timeline({ delay: i * 0.08 }).to(plate, {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 0.55,
                ease: 'power3.inOut',
              })
              if (sheet) {
                tl.to(
                  sheet,
                  {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: 0.58,
                    ease: 'power3.inOut',
                  },
                  0.24
                ).to(sheet, { x: 0, duration: 0.45, ease: 'back.out(1.8)' }, 0.62)
              }
            })
          },
        })
      }

      // -----------------------------------------------------------------------
      // STAGE 5: ROLLING DISC TIMELINE + TURN-IN KPI + PILL BARS + STACKING CARDS
      // -----------------------------------------------------------------------
      const rollList = containerRef.current?.querySelector<HTMLElement>('[data-roll-list]')
      if (rollList) {
        const disc = rollList.querySelector<HTMLElement>('.pr-disc')
        const steps = rollList.querySelectorAll<HTMLElement>('.pr-step')
        steps.forEach((step) => {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 64%',
            onEnter: () => step.classList.add('is-on'),
            onLeaveBack: () => step.classList.remove('is-on'),
          })
        })
        if (disc) {
          const runDist = () => Math.max(0, rollList.offsetHeight - disc.offsetHeight)
          gsap.to(disc, {
            y: runDist,
            rotation: () => (runDist() / (disc.offsetWidth / 2)) * 57.3,
            ease: 'none',
            scrollTrigger: {
              trigger: rollList,
              start: 'top 64%',
              end: () => `+=${runDist()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        }
      }

      const kpiRow = containerRef.current?.querySelector<HTMLElement>('[data-turn-in]')
      if (kpiRow) {
        gsap.from(kpiRow.children, {
          rotation: -14,
          y: 36,
          opacity: 0,
          transformOrigin: '0% 100%',
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          scrollTrigger: {
            trigger: kpiRow,
            start: 'top 84%',
            once: true,
          },
        })
      }

      const stackCards = gsap.utils.toArray<HTMLElement>('[data-stack] .vo-card')
      stackCards.forEach((card, i) => {
        const nextCard = stackCards[i + 1]
        if (!nextCard) return
        gsap.to(card, {
          scale: 0.94,
          rotation: i % 2 ? 1.2 : -1.2,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top 100px',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
      })

      gsap.from('.foot-inks i', {
        scaleY: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: {
          trigger: '.foot-inks',
          start: 'top bottom',
          once: true,
        },
      })
    },
    { scope: containerRef }
  )

  return (
    <SmoothScrollProvider>
      <div ref={containerRef} className="relative isolate">
        {/* Fixed Full-Viewport 3D Optical Scanner Rig (z-10, visible strictly in Hero, Philosophy & Manifesto) */}
        <ScannerCanvas />

        {/* Modulo Scroll Sections */}
        <HeroModulo />
        <CapabilitiesPills />
        <ManifestoInterlude />
        <PresetsAndMosaic />
        <WorkflowAndMetrics />
        <FaqAndUpload />

        {/* Floating Quick-Scan Dock */}
        <a
          href="#upload-hub"
          aria-label="Jump to Upload Hub"
          className="fixed bottom-5 right-5 z-30 pill-btn h-11 px-5 border border-white/15 bg-emeraldScan text-white text-xs shadow-lg hover:brightness-110 hover:-translate-y-0.5"
        >
          <Upload className="h-4 w-4" />
          <span>Quick Scan</span>
        </a>
      </div>
    </SmoothScrollProvider>
  )
}
