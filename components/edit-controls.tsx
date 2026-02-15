"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Sun, Contrast, Ghost, Sparkles, Wand2, Droplets, Zap, Palette, Layers, RefreshCcw } from "lucide-react"

interface EditControlsProps {
  id: string
  ids?: string[]
  brightness: number
  setBrightness: (value: number) => void
  contrast: number
  setContrast: (value: number) => void
  saturation: number
  setSaturation: (value: number) => void
  sharpness: number
  setSharpness: (value: number) => void
  hueRotate: number
  setHueRotate: (value: number) => void
  sepia: number
  setSepia: (value: number) => void
  invert: boolean
  setInvert: (value: boolean) => void
  isColor: boolean
  setIsColor: (value: boolean) => void
}

export function EditControls({
  id,
  ids,
  brightness,
  setBrightness,
  contrast,
  setContrast,
  saturation,
  setSaturation,
  sharpness,
  setSharpness,
  hueRotate,
  setHueRotate,
  sepia,
  setSepia,
  invert,
  setInvert,
  isColor,
  setIsColor,
}: EditControlsProps) {
  const [processing, setProcessing] = useState(false)
  const router = useRouter()

  const handleProcess = async () => {
    setProcessing(true)
    const list = ids && ids.length > 0 ? ids : [id]

    try {
      // Process all images concurrently
      const promises = list.map(fileId =>
        fetch("/api/process", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: fileId,
            brightness,
            contrast,
            saturation,
            sharpness,
            hueRotate,
            sepia,
            invert,
            isColor
          }),
        })
      )

      const responses = await Promise.all(promises)
      const allOk = responses.every(r => r.ok)

      if (allOk) {
        router.push(`/result/${id}${ids ? `?ids=${ids.join(',')}` : ''}`)
      } else {
        throw new Error("One or more images failed to process")
      }
    } catch (error) {
      console.error("Error processing images:", error)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500 pb-12">
      <div className="space-y-6">
        {/* Brightness */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                <Sun className="w-4 h-4" />
              </div>
              <Label htmlFor="brightness" className="text-sm font-bold uppercase tracking-wider">Brightness</Label>
            </div>
            <span className="text-sm font-mono font-bold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800">{brightness}%</span>
          </div>
          <Slider
            id="brightness"
            min={-100}
            max={100}
            step={1}
            value={[brightness]}
            onValueChange={(value) => setBrightness(value[0])}
            className="py-4"
          />
        </div>

        {/* Contrast */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <Contrast className="w-4 h-4" />
              </div>
              <Label htmlFor="contrast" className="text-sm font-bold uppercase tracking-wider">Contrast</Label>
            </div>
            <span className="text-sm font-mono font-bold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800">{contrast}%</span>
          </div>
          <Slider
            id="contrast"
            min={-100}
            max={100}
            step={1}
            value={[contrast]}
            onValueChange={(value) => setContrast(value[0])}
            className="py-4"
          />
        </div>

        {/* Saturation */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400">
                <Droplets className="w-4 h-4" />
              </div>
              <Label htmlFor="saturation" className="text-sm font-bold uppercase tracking-wider">Saturation</Label>
            </div>
            <span className="text-sm font-mono font-bold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800">{saturation}%</span>
          </div>
          <Slider
            id="saturation"
            min={-100}
            max={100}
            step={1}
            value={[saturation]}
            onValueChange={(value) => setSaturation(value[0])}
            className="py-4"
          />
        </div>

        {/* Sharpness */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400">
                <Zap className="w-4 h-4" />
              </div>
              <Label htmlFor="sharpness" className="text-sm font-bold uppercase tracking-wider">Sharpness</Label>
            </div>
            <span className="text-sm font-mono font-bold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800">{sharpness}%</span>
          </div>
          <Slider
            id="sharpness"
            min={0}
            max={100}
            step={1}
            value={[sharpness]}
            onValueChange={(value) => setSharpness(value[0])}
            className="py-4"
          />
        </div>

        {/* Hue Rotate */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
                <Palette className="w-4 h-4" />
              </div>
              <Label htmlFor="hue" className="text-sm font-bold uppercase tracking-wider">Hue Rotate</Label>
            </div>
            <span className="text-sm font-mono font-bold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800">{hueRotate}°</span>
          </div>
          <Slider
            id="hue"
            min={0}
            max={360}
            step={1}
            value={[hueRotate]}
            onValueChange={(value) => setHueRotate(value[0])}
            className="py-4"
          />
        </div>

        {/* Switches */}
        <div className="grid grid-cols-1 gap-4 p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between group/switch cursor-pointer hover:bg-white dark:hover:bg-zinc-900 p-2 rounded-2xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover/switch:bg-primary group-hover/switch:text-primary-foreground transition-all duration-300">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold group-hover/switch:text-primary transition-colors">Full Color Mode</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Keep natural colors</p>
              </div>
            </div>
            <Switch checked={isColor} onCheckedChange={setIsColor} />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800 group/switch cursor-pointer hover:bg-white dark:hover:bg-zinc-900 p-2 rounded-2xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 group-hover/switch:bg-primary group-hover/switch:text-primary-foreground transition-all duration-300">
                <RefreshCcw className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold group-hover/switch:text-primary transition-colors">Invert Colors</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Perfect for negatives</p>
              </div>
            </div>
            <Switch checked={invert} onCheckedChange={setInvert} />
          </div>
        </div>
      </div>

      <Button
        onClick={handleProcess}
        className="w-full h-16 rounded-[1.5rem] text-lg font-extrabold gap-3 btn-premium shadow-xl shadow-primary/20 hover:shadow-primary/40 bg-primary text-primary-foreground"
        disabled={processing}
      >
        {processing ? (
          <div className="w-6 h-6 border-2 border-primary-foreground/20 border-t-primary-foreground rounded-full animate-spin" />
        ) : (
          <Wand2 className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        )}
        {processing ? "Applying Filters..." : "Finish Enhancement"}
      </Button>

      <div className="text-center">
        <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1 uppercase tracking-widest font-bold opacity-60">
          <Ghost className="w-3 h-3" />
          End-to-End browser processing
        </p>
      </div>
    </div>
  )
}
