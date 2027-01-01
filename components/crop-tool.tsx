'use client'

import type React from 'react'
import { useState, useRef, useCallback, useEffect } from 'react'
import {
  CropIcon,
  RotateCw,
  RotateCcw,
  RefreshCcw,
  Undo2,
  AlertCircle,
  Loader2,
  Maximize2,
  RectangleVertical,
  RectangleHorizontal,
  CreditCard,
  Square,
} from 'lucide-react'

export interface CropPoint {
  x: number
  y: number
}

export type AspectPreset = 'free' | 'full' | 'a4-portrait' | 'a4-landscape' | 'id-card' | 'square'

interface CropWorkspaceProps {
  id: string
  version: number
  onCropComplete: () => void
}

const PIN_COLOR = '#0f9d6e'

function computePresetPoints(width: number, height: number, preset: AspectPreset): CropPoint[] {
  if (preset === 'full') {
    const pad = Math.min(width, height) * 0.015
    return [
      { x: pad, y: pad },
      { x: width - pad, y: pad },
      { x: width - pad, y: height - pad },
      { x: pad, y: height - pad },
    ]
  }
  if (preset === 'free') {
    const m = Math.min(width, height) * 0.08
    return [
      { x: m, y: m },
      { x: width - m, y: m },
      { x: width - m, y: height - m },
      { x: m, y: height - m },
    ]
  }

  const ratios: Record<Exclude<AspectPreset, 'free' | 'full'>, number> = {
    'a4-portrait': 210 / 297,
    'a4-landscape': 297 / 210,
    'id-card': 85.6 / 54,
    square: 1,
  }
  const targetRatio = ratios[preset]
  const maxW = width * 0.88
  const maxH = height * 0.88
  let boxW = maxW
  let boxH = boxW / targetRatio
  if (boxH > maxH) {
    boxH = maxH
    boxW = boxH * targetRatio
  }
  const left = (width - boxW) / 2
  const top = (height - boxH) / 2
  return [
    { x: left, y: top },
    { x: left + boxW, y: top },
    { x: left + boxW, y: top + boxH },
    { x: left, y: top + boxH },
  ]
}

const RATIO_OPTIONS: Array<{ id: AspectPreset; label: string; icon: React.ReactNode }> = [
  { id: 'free', label: 'Auto Margin', icon: <CropIcon className="h-3.5 w-3.5" /> },
  { id: 'full', label: 'Full Frame', icon: <Maximize2 className="h-3.5 w-3.5" /> },
  { id: 'a4-portrait', label: 'A4 Portrait', icon: <RectangleVertical className="h-3.5 w-3.5" /> },
  { id: 'a4-landscape', label: 'A4 Wide', icon: <RectangleHorizontal className="h-3.5 w-3.5" /> },
  { id: 'id-card', label: 'ID Card', icon: <CreditCard className="h-3.5 w-3.5" /> },
  { id: 'square', label: '1:1 Square', icon: <Square className="h-3.5 w-3.5" /> },
]

/**
 * Full-stage interactive 4-corner crop studio with unified Pointer Events (touch & mouse),
 * aspect-ratio snap presets, ±90° rotation, and non-destructive Restore Original.
 */
export function CropTool({ id, version, onCropComplete }: CropWorkspaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  const [points, setPoints] = useState<CropPoint[]>([])
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [activeRatio, setActiveRatio] = useState<AspectPreset>('free')
  const [dimensions, setDimensions] = useState({ w: 0, h: 0 })
  const [loading, setLoading] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setPoints([])
    setRotation(0)
    setActiveRatio('free')
    setDraggingIndex(null)
    setImageLoaded(false)
    setError(null)
  }, [id, version])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const image = imageRef.current

    if (!canvas || !ctx || !image || image.naturalWidth === 0) return

    const isRotated = rotation === 90 || rotation === 270
    const displayWidth = isRotated ? image.naturalHeight : image.naturalWidth
    const displayHeight = isRotated ? image.naturalWidth : image.naturalHeight

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth
      canvas.height = displayHeight
      setDimensions({ w: displayWidth, h: displayHeight })
    }

    let currentPoints = points
    if (currentPoints.length !== 4) {
      currentPoints = computePresetPoints(canvas.width, canvas.height, activeRatio)
      setPoints(currentPoints)
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)
    ctx.restore()

    // Calm dark translucent surround mask
    ctx.fillStyle = 'rgba(23, 28, 40, 0.54)'
    ctx.beginPath()
    ctx.rect(0, 0, canvas.width, canvas.height)
    ctx.moveTo(currentPoints[0].x, currentPoints[0].y)
    for (let i = 3; i >= 0; i--) {
      ctx.lineTo(currentPoints[i].x, currentPoints[i].y)
    }
    ctx.closePath()
    ctx.fill()

    // Subtle rule-of-thirds interior guide lines
    const minX = Math.min(...currentPoints.map((p) => p.x))
    const maxX = Math.max(...currentPoints.map((p) => p.x))
    const minY = Math.min(...currentPoints.map((p) => p.y))
    const maxY = Math.max(...currentPoints.map((p) => p.y))
    const strokeUnit = Math.max(2, Math.round(Math.min(canvas.width, canvas.height) / 380))

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.lineWidth = Math.max(1, strokeUnit * 0.55)
    ctx.beginPath()
    for (let k = 1; k <= 2; k++) {
      const gx = minX + ((maxX - minX) * k) / 3
      const gy = minY + ((maxY - minY) * k) / 3
      ctx.moveTo(gx, minY)
      ctx.lineTo(gx, maxY)
      ctx.moveTo(minX, gy)
      ctx.lineTo(maxX, gy)
    }
    ctx.stroke()

    // Crisp studio emerald selection outline
    ctx.strokeStyle = PIN_COLOR
    ctx.lineWidth = strokeUnit * 1.5
    ctx.beginPath()
    ctx.moveTo(currentPoints[0].x, currentPoints[0].y)
    for (let i = 1; i < 4; i++) {
      ctx.lineTo(currentPoints[i].x, currentPoints[i].y)
    }
    ctx.closePath()
    ctx.stroke()

    // Cohesive Studio Corner Handles
    const handleRadius = Math.max(11, Math.min(canvas.width, canvas.height) * 0.02)
    currentPoints.forEach((point, index) => {
      const isDragging = draggingIndex === index

      ctx.beginPath()
      ctx.arc(
        point.x,
        point.y,
        isDragging ? handleRadius * 1.75 : handleRadius * 1.35,
        0,
        2 * Math.PI
      )
      ctx.fillStyle = 'rgba(15, 157, 110, 0.25)'
      ctx.fill()

      ctx.beginPath()
      ctx.arc(point.x, point.y, handleRadius, 0, 2 * Math.PI)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      ctx.strokeStyle = PIN_COLOR
      ctx.lineWidth = strokeUnit * 1.4
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(point.x, point.y, handleRadius * 0.34, 0, 2 * Math.PI)
      ctx.fillStyle = PIN_COLOR
      ctx.fill()
    })
  }, [rotation, points, draggingIndex, activeRatio])

  useEffect(() => {
    if (imageLoaded) draw()
  }, [imageLoaded, draw])

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): CropPoint | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: Math.max(0, Math.min(canvas.width, (e.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (e.clientY - rect.top) * scaleY)),
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const pt = getCanvasPoint(e)
    if (!canvas || !pt) return

    const rect = canvas.getBoundingClientRect()
    const hitRadius = 40 * (canvas.width / rect.width)

    let closestIdx = -1
    let minDist = Infinity
    points.forEach((p, idx) => {
      const d = Math.hypot(p.x - pt.x, p.y - pt.y)
      if (d < hitRadius && d < minDist) {
        minDist = d
        closestIdx = idx
      }
    })

    if (closestIdx !== -1) {
      e.currentTarget.setPointerCapture(e.pointerId)
      setDraggingIndex(closestIdx)
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingIndex === null) return
    const pt = getCanvasPoint(e)
    if (!pt) return
    setPoints((prev) => {
      const next = [...prev]
      next[draggingIndex] = pt
      return next
    })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingIndex !== null) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {
        // already released
      }
      setDraggingIndex(null)
    }
  }

  const applyAspectPreset = (preset: AspectPreset) => {
    setActiveRatio(preset)
    if (canvasRef.current && canvasRef.current.width > 0) {
      setPoints(
        computePresetPoints(canvasRef.current.width, canvasRef.current.height, preset)
      )
    }
  }

  const rotateBy = (delta: number) => {
    setPoints([])
    setRotation((prev) => (prev + delta + 360) % 360)
  }

  const handleCropSubmit = async () => {
    if (!canvasRef.current || points.length !== 4) return
    setLoading(true)
    setError(null)
    try {
      const canvas = canvasRef.current
      const normalizedPoints = points.map((p) => ({
        x: Math.max(0, Math.min(1, p.x / canvas.width)),
        y: Math.max(0, Math.min(1, p.y / canvas.height)),
      }))

      const response = await fetch('/api/crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, points: normalizedPoints, rotation }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to apply crop')

      setRotation(0)
      setPoints([])
      onCropComplete()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to crop image')
    } finally {
      setLoading(false)
    }
  }

  const handleRestoreOriginal = async () => {
    setRestoring(true)
    setError(null)
    try {
      const response = await fetch('/api/crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, restore: true }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Original backup unavailable')

      setRotation(0)
      setPoints([])
      onCropComplete()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restore original')
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row h-full w-full gap-4">
      {/* BIG MAIN CROP CANVAS STAGE */}
      <div className="flex-1 flex flex-col items-center justify-center rounded-xl border border-border bg-paper/80 dark:bg-[#0c1018] p-4 min-h-[460px] relative">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="max-h-[64vh] max-w-full w-auto h-auto cursor-crosshair rounded shadow-md block"
          style={{ touchAction: 'none' }}
        />
        <img
          ref={imageRef}
          src={`/api/uploads/${id}.png?v=${version}`}
          alt="Document crop canvas source"
          onLoad={() => setImageLoaded(true)}
          className="hidden"
        />

        {!imageLoaded && (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin text-emeraldScan" />
            <span className="font-mono text-xs uppercase">Loading geometry canvas...</span>
          </div>
        )}

        {imageLoaded && dimensions.w > 0 && (
          <div className="mt-3 flex items-center gap-4 font-mono text-[11px] text-muted-foreground">
            <span>
              {dimensions.w} × {dimensions.h} px
            </span>
            <span>•</span>
            <span>Rotation: {rotation}°</span>
            <span>•</span>
            <span>Drag any corner handle to adjust</span>
          </div>
        )}
      </div>

      {/* CLEAN RIGHT GEOMETRY INSPECTOR */}
      <aside className="w-full lg:w-[320px] shrink-0 ink-panel p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emeraldScan mb-1">
              Geometry Studio
            </p>
            <h2 className="font-display text-lg font-black uppercase tracking-tight">
              Crop &amp; Orientation
            </h2>
          </div>

          {/* Aspect Ratio Snap Presets */}
          <div className="space-y-2.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Frame Ratio Presets
            </p>
            <div className="grid grid-cols-2 gap-2">
              {RATIO_OPTIONS.map((opt) => {
                const active = activeRatio === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applyAspectPreset(opt.id)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'border-emeraldScan bg-emeraldScan/10 text-emeraldScan'
                        : 'border-border bg-background/60 hover:border-emeraldScan/60'
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Rotate & Reset Controls */}
          <div className="space-y-2.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Orientation &amp; Backup
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => rotateBy(-90)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background/70 h-10 text-xs font-semibold hover:border-emeraldScan"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Left 90°</span>
              </button>
              <button
                type="button"
                onClick={() => rotateBy(90)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background/70 h-10 text-xs font-semibold hover:border-emeraldScan"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Right 90°</span>
              </button>
              <button
                type="button"
                onClick={() => applyAspectPreset('free')}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background/70 h-10 text-xs font-semibold hover:border-emeraldScan"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                <span>Reset Pins</span>
              </button>
              <button
                type="button"
                onClick={handleRestoreOriginal}
                disabled={restoring || loading}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-amberSignal/40 bg-amberSignal/10 text-foreground h-10 text-xs font-semibold hover:bg-amberSignal/20 disabled:opacity-50"
              >
                {restoring ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Undo2 className="h-3.5 w-3.5 text-amberSignal" />
                )}
                <span>Restore Orig</span>
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-pinkCrop/50 bg-pinkCrop/10 px-3 py-2 text-xs font-semibold"
            >
              <AlertCircle className="h-4 w-4 text-pinkCrop shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-4 border-t border-border">
          <button
            type="button"
            onClick={handleCropSubmit}
            disabled={loading || restoring || !imageLoaded || points.length !== 4}
            className="pill-btn w-full h-11 bg-emeraldScan text-white text-xs shadow-sm hover:brightness-110 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CropIcon className="h-4 w-4" />
            )}
            <span>{loading ? 'Applying Crop...' : `Apply Crop & Rotate (${rotation}°)`}</span>
          </button>
          <p className="text-center font-mono text-[10px] text-muted-foreground">
            Non-destructive: original backup stays recoverable
          </p>
        </div>
      </aside>
    </div>
  )
}
