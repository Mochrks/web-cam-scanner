"use client"

import type React from "react"
import Image from 'next/image';
import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CropIcon, RotateCw, RefreshCcw } from "lucide-react"

interface Point {
    x: number
    y: number
}

interface CropToolProps {
    id: string
    onCropComplete: () => void
}

export function CropTool({ id, onCropComplete }: CropToolProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const imageRef = useRef<HTMLImageElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const [points, setPoints] = useState<Point[]>([])
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
    const [imageLoaded, setImageLoaded] = useState(false)
    const [rotation, setRotation] = useState(0)
    const [loading, setLoading] = useState(false)

    // Single unified draw function
    const draw = useCallback(() => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext("2d")
        const image = imageRef.current

        if (!canvas || !ctx || !image || image.width === 0) return

        // 1. Sync Dimensions
        const isRotated = rotation === 90 || rotation === 270
        const displayWidth = isRotated ? image.height : image.width
        const displayHeight = isRotated ? image.width : image.height

        if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
            canvas.width = displayWidth
            canvas.height = displayHeight
        }

        // 2. Initialize points if empty
        let currentPoints = points
        if (currentPoints.length === 0) {
            const margin = Math.min(canvas.width, canvas.height) * 0.1
            currentPoints = [
                { x: margin, y: margin },
                { x: canvas.width - margin, y: margin },
                { x: canvas.width - margin, y: canvas.height - margin },
                { x: margin, y: canvas.height - margin },
            ]
            setPoints(currentPoints)
        }

        // 3. Clear and Draw Image
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.translate(canvas.width / 2, canvas.height / 2)
        ctx.rotate((rotation * Math.PI) / 180)
        ctx.drawImage(image, -image.width / 2, -image.height / 2)
        ctx.restore()

        // 4. Draw Overlay if points exist
        if (currentPoints.length === 4) {
            // Dark background
            ctx.fillStyle = "rgba(0, 0, 0, 0.5)"
            ctx.beginPath()
            ctx.rect(0, 0, canvas.width, canvas.height)
            
            // Cut out selection
            ctx.moveTo(currentPoints[0].x, currentPoints[0].y)
            for (let i = 3; i >= 0; i--) {
                ctx.lineTo(currentPoints[i].x, currentPoints[i].y)
            }
            ctx.closePath()
            ctx.fill()

            // Green Lines
            ctx.shadowBlur = 15
            ctx.shadowColor = "rgba(16, 185, 129, 0.6)"
            ctx.strokeStyle = "#10b981"
            ctx.lineWidth = 4
            ctx.beginPath()
            ctx.moveTo(currentPoints[0].x, currentPoints[0].y)
            for (let i = 1; i < 4; i++) {
                ctx.lineTo(currentPoints[i].x, currentPoints[i].y)
            }
            ctx.closePath()
            ctx.stroke()
            ctx.shadowBlur = 0

            // Handles
            currentPoints.forEach((point, index) => {
                const isDragging = draggingIndex === index
                
                // Glow
                ctx.beginPath()
                ctx.arc(point.x, point.y, isDragging ? 24 : 18, 0, 2 * Math.PI)
                ctx.fillStyle = "rgba(16, 185, 129, 0.3)"
                ctx.fill()

                // White circle
                ctx.beginPath()
                ctx.arc(point.x, point.y, 12, 0, 2 * Math.PI)
                ctx.fillStyle = "#ffffff"
                ctx.fill()
                ctx.strokeStyle = "#10b981"
                ctx.lineWidth = 4
                ctx.stroke()

                // Center dot
                ctx.beginPath()
                ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI)
                ctx.fillStyle = "#10b981"
                ctx.fill()
            })
        }
    }, [rotation, points, draggingIndex])

    // Handle mouse events
    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current
        if (!canvas) return

        const rect = canvas.getBoundingClientRect()
        const scaleX = canvas.width / rect.width
        const scaleY = canvas.height / rect.height
        const x = (e.clientX - rect.left) * scaleX
        const y = (e.clientY - rect.top) * scaleY

        // Find if we're clicking near a corner point
        const cornerIndex = points.findIndex((point) => {
            const distance = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2))
            return distance < (40 * scaleX) // Larger hit area
        })

        if (cornerIndex !== -1) {
            setDraggingIndex(cornerIndex)
        }
    }

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (draggingIndex === null) return

        const canvas = canvasRef.current
        if (!canvas) return

        const rect = canvas.getBoundingClientRect()
        const x = Math.max(0, Math.min(canvas.width, (e.clientX - rect.left) * (canvas.width / rect.width)))
        const y = Math.max(0, Math.min(canvas.height, (e.clientY - rect.top) * (canvas.height / rect.height)))

        // Update point position
        const newPoints = [...points]
        newPoints[draggingIndex] = { x, y }
        setPoints(newPoints)
    }

    const handleMouseUp = () => {
        setDraggingIndex(null)
    }

    const handleImageLoad = () => {
        setImageLoaded(true)
        draw()
    }

    const handleRotate = () => {
        setRotation((prev) => (prev + 90) % 360)
    }

    const handleCropSubmit = async () => {
        if (!canvasRef.current) return

        setLoading(true)
        try {
            const canvas = canvasRef.current
            const normalizedPoints = points.map((point) => ({
                x: point.x / canvas.width,
                y: point.y / canvas.height,
            }))

            const response = await fetch("/api/crop", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    id,
                    points: normalizedPoints,
                    rotation,
                }),
            })

            if (!response.ok) {
                throw new Error("Failed to crop image")
            }

            setPoints([]) // Reset points after success
            onCropComplete()
        } catch (error) {
            console.error("Error cropping image:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (imageLoaded) {
            draw()
        }
    }, [imageLoaded, draw])

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="relative group overflow-hidden rounded-3xl border bg-zinc-100 dark:bg-zinc-900 shadow-inner" ref={containerRef}>
                <canvas
                    ref={canvasRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    className="w-full h-auto cursor-crosshair transition-opacity duration-300"
                    style={{ maxHeight: "60vh", touchAction: 'none' }}
                />
                <img
                    ref={imageRef}
                    src={`/uploads/${id}.png?t=${Date.now()}`}
                    alt={`Original image for cropping`}
                    onLoad={handleImageLoad}
                    className="hidden"
                />

                {!imageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                    variant="outline"
                    onClick={handleRotate}
                    className="flex-1 h-14 rounded-2xl gap-2 font-bold border-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                >
                    <RotateCw className="w-5 h-5 text-primary" />
                    Rotate 90°
                </Button>
                <Button
                    variant="outline"
                    onClick={() => setPoints([])}
                    className="flex-1 h-14 rounded-2xl gap-2 font-bold border-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                >
                    <RefreshCcw className="w-5 h-5 text-orange-500" />
                    Reset
                </Button>
                <Button
                    onClick={handleCropSubmit}
                    disabled={loading || !imageLoaded || points.length !== 4}
                    className="h-14 rounded-2xl gap-2 font-bold shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-primary-foreground/20 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                        <CropIcon className="w-5 h-5" />
                    )}
                    {loading ? "Transforming..." : " Transform"}
                </Button>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span>Using AI-powered edge detection technology</span>
                </div>
            </div>
        </div>
    )
}

