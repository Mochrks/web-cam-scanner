"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Sun, Contrast, Sparkles, Wand2, Droplets, Zap, Palette, RefreshCcw, Loader2 } from "lucide-react"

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
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleProcess = async () => {
    setProcessing(true)
    setError(null)
    const list = ids && ids.length > 0 ? ids : [id]

    try {
      // Process images sequentially to avoid CPU spikes and memory issues
      for (const fileId of list) {
        const response = await fetch("/api/process", {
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

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || `Failed to process image ${fileId}`)
        }
      }

      router.push(`/result/${id}${ids ? `?ids=${ids.join(',')}` : ''}`)
    } catch (err) {
      console.error("Error processing images:", err)
      setError(err instanceof Error ? err.message : "Failed to process images")
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 pb-12">
      <div className="space-y-6">
        {/* Brightness */}
        <div className="group space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform">
                <Sun className="w-4 h-4" />
              </div>
              <Label htmlFor="brightness" className="text-sm font-black uppercase tracking-widest opacity-70">Brightness</Label>
            </div>
            <span className="text-xs font-mono font-black px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-primary">{brightness}%</span>
          </div>
          <Slider
            id="brightness"
            min={-100}
            max={100}
            step={1}
            value={[brightness]}
            onValueChange={(value) => setBrightness(value[0])}
            className="py-2"
          />
        </div>

        {/* Contrast */}
        <div className="group space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                <Contrast className="w-4 h-4" />
              </div>
              <Label htmlFor="contrast" className="text-sm font-black uppercase tracking-widest opacity-70">Contrast</Label>
            </div>
            <span className="text-xs font-mono font-black px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-primary">{contrast}%</span>
          </div>
          <Slider
            id="contrast"
            min={-100}
            max={100}
            step={1}
            value={[contrast]}
            onValueChange={(value) => setContrast(value[0])}
            className="py-2"
          />
        </div>

        {/* Saturation */}
        <div className="group space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 group-hover:scale-110 transition-transform">
                <Droplets className="w-4 h-4" />
              </div>
              <Label htmlFor="saturation" className="text-sm font-black uppercase tracking-widest opacity-70">Saturation</Label>
            </div>
            <span className="text-xs font-mono font-black px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-primary">{saturation}%</span>
          </div>
          <Slider
            id="saturation"
            min={-100}
            max={100}
            step={1}
            value={[saturation]}
            onValueChange={(value) => setSaturation(value[0])}
            className="py-2"
          />
        </div>

        {/* Sharpness */}
        <div className="group space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                <Zap className="w-4 h-4" />
              </div>
              <Label htmlFor="sharpness" className="text-sm font-black uppercase tracking-widest opacity-70">Sharpness</Label>
            </div>
            <span className="text-xs font-mono font-black px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-primary">{sharpness}%</span>
          </div>
          <Slider
            id="sharpness"
            min={0}
            max={100}
            step={1}
            value={[sharpness]}
            onValueChange={(value) => setSharpness(value[0])}
            className="py-2"
          />
        </div>

        {/* Hue Rotate */}
        <div className="group space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                <Palette className="w-4 h-4" />
              </div>
              <Label htmlFor="hue" className="text-sm font-black uppercase tracking-widest opacity-70">Hue Rotate</Label>
            </div>
            <span className="text-xs font-mono font-black px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-primary">{hueRotate}°</span>
          </div>
          <Slider
            id="hue"
            min={0}
            max={360}
            step={1}
            value={[hueRotate]}
            onValueChange={(value) => setHueRotate(value[0])}
            className="py-2"
          />
        </div>

        {/* Switches */}
        <div className="grid grid-cols-1 gap-3 p-4 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-900 transition-colors">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest">Full Color</p>
              </div>
            </div>
            <Switch checked={isColor} onCheckedChange={setIsColor} />
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-white dark:hover:bg-zinc-900 transition-colors">
            <div className="flex items-center gap-3">
              <RefreshCcw className="w-4 h-4 text-zinc-400" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest">Invert</p>
              </div>
            </div>
            <Switch checked={invert} onCheckedChange={setInvert} />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold animate-in shake duration-300">
          {error}
        </div>
      )}

      <Button
        onClick={handleProcess}
        className="w-full h-16 rounded-[1.5rem] text-lg font-black gap-3 btn-premium shadow-2xl shadow-primary/20 bg-primary text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-all"
        disabled={processing}
      >
        {processing ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : (
          <Wand2 className="w-6 h-6" />
        )}
        {processing ? "Applying Filters..." : "Finish Enhancement"}
      </Button>

      <p className="text-[10px] text-center text-muted-foreground uppercase font-black tracking-[0.2em] opacity-40">
        AI-Powered Enhancement
      </p>
    </div>
  )
}
