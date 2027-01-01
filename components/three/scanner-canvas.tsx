'use client'

import React, { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { StudioLights } from './studio-lights'
import { ScannerRig } from './scanner-rig'
import { INITIAL_SCANNER_STATE, scannerSceneState } from './scene-state'

interface BoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false }
  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true }
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function StaticScannerFallback() {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-end px-8 opacity-85">
      <img
        src="/images/scanner-fallback.png"
        alt="MODULO-SCAN 01 Optical Scanner 3D Render"
        className="max-w-[46vw] max-h-[65vh] object-contain drop-shadow-2xl"
      />
    </div>
  )
}

export function ScannerCanvas() {
  const [canRenderWebGL, setCanRenderWebGL] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onMq)

    try {
      const testCanvas = document.createElement('canvas')
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
      if (!gl) setCanRenderWebGL(false)
    } catch {
      setCanRenderWebGL(false)
    }

    // Mirror scannerSceneState.canvasOpacity smoothly onto DOM wrapper without React state or CSS lag
    let rafId = 0
    let currentOpacity = scannerSceneState.canvasOpacity
    let lastTime = performance.now()
    const syncOpacity = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const target = scannerSceneState.canvasOpacity
      currentOpacity += (target - currentOpacity) * (1 - Math.exp(-10 * dt))
      if (Math.abs(target - currentOpacity) < 0.002) currentOpacity = target

      if (wrapperRef.current) {
        wrapperRef.current.style.opacity = currentOpacity.toFixed(4)
        wrapperRef.current.style.visibility = currentOpacity <= 0.004 ? 'hidden' : 'visible'
      }
      rafId = requestAnimationFrame(syncOpacity)
    }
    rafId = requestAnimationFrame(syncOpacity)

    return () => {
      mq.removeEventListener('change', onMq)
      cancelAnimationFrame(rafId)
    }
  }, [])

  if (reducedMotion || !canRenderWebGL) {
    return <StaticScannerFallback />
  }

  return (
    <div
      ref={wrapperRef}
      className="fixed inset-0 z-10 pointer-events-none will-change-[opacity]"
      aria-hidden="true"
    >
      <CanvasErrorBoundary fallback={<StaticScannerFallback />}>
        <Canvas
          shadows="percentage"
          dpr={[1, 1.5]}
          camera={{
            position: [
              INITIAL_SCANNER_STATE.camX,
              INITIAL_SCANNER_STATE.camY,
              INITIAL_SCANNER_STATE.camZ,
            ],
            fov: 35,
            near: 0.1,
            far: 50,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <StudioLights />
            <ScannerRig />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  )
}
