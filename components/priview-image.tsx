"use client"

import Image from "next/image"
import { useEffect, useState } from "react"

interface PreviewImageProps {
    src: string
    alt: string
    width: number
    height: number
    className?: string
    brightness?: number
    contrast?: number
    saturation?: number
    hueRotate?: number
    sepia?: number
    invert?: boolean
    isColor?: boolean
}

export function PreviewImage({
    src,
    alt,
    width,
    height,
    className = "",
    brightness = 0,
    contrast = 0,
    saturation = 0,
    hueRotate = 0,
    sepia = 0,
    invert = false,
    isColor = false,
}: PreviewImageProps) {
    const [style, setStyle] = useState({})

    useEffect(() => {
        const brightnessValue = 1 + brightness / 100
        const contrastValue = 1 + contrast / 100
        const saturationValue = 1 + saturation / 100
        const grayscaleValue = isColor ? 0 : 1
        const invertValue = invert ? 1 : 0
        const sepiaValue = sepia / 100

        setStyle({
            filter: `brightness(${brightnessValue}) contrast(${contrastValue}) saturate(${saturationValue}) grayscale(${grayscaleValue}) hue-rotate(${hueRotate}deg) invert(${invertValue}) sepia(${sepiaValue})`,
        })
    }, [brightness, contrast, saturation, hueRotate, invert, sepia, isColor])

    return (
        <div className="relative aspect-[4/3] w-full">
            <Image
                src={src || "/placeholder.svg"}
                alt={alt}
                fill
                className={`object-contain ${className}`}
                style={style}
                priority
            />
        </div>
    )
}

