'use client'

import { useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Sun,
  Contrast,
  Droplets,
  Zap,
  Palette,
  Flame,
  Sparkles,
  RefreshCcw,
  CopyCheck,
  ChevronDown,
  RotateCcw,
  Wand2,
} from 'lucide-react'
import {
  DEFAULT_FILTER_CONFIG,
  SCANNER_PRESETS,
  type FilterConfig,
} from '@/lib/scanner-presets'

interface EditControlsProps {
  pageCount: number
  filters: FilterConfig
  onUpdateFilter: <K extends keyof FilterConfig>(key: K, value: FilterConfig[K]) => void
  onApplyPreset: (config: FilterConfig) => void
  onApplyToAllPages: () => void
  onResetPage: () => void
}

function isSameConfig(a: FilterConfig, b: FilterConfig): boolean {
  return (
    a.brightness === b.brightness &&
    a.contrast === b.contrast &&
    a.saturation === b.saturation &&
    a.sharpness === b.sharpness &&
    a.hueRotate === b.hueRotate &&
    a.sepia === b.sepia &&
    a.invert === b.invert &&
    a.isColor === b.isColor
  )
}

export function EditControls({
  pageCount,
  filters,
  onUpdateFilter,
  onApplyPreset,
  onApplyToAllPages,
  onResetPage,
}: EditControlsProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [appliedAllNotice, setAppliedAllNotice] = useState(false)

  const handleApplyAll = () => {
    onApplyToAllPages()
    setAppliedAllNotice(true)
    setTimeout(() => setAppliedAllNotice(false), 1800)
  }

  const coreSliders: Array<{
    key: 'brightness' | 'contrast' | 'sharpness'
    label: string
    unit: string
    min: number
    max: number
    defaultVal: number
    icon: React.ReactNode
  }> = [
    {
      key: 'brightness',
      label: 'Brightness',
      unit: '%',
      min: -100,
      max: 100,
      defaultVal: DEFAULT_FILTER_CONFIG.brightness,
      icon: <Sun className="h-3.5 w-3.5 text-amberSignal" />,
    },
    {
      key: 'contrast',
      label: 'Contrast',
      unit: '%',
      min: -100,
      max: 100,
      defaultVal: DEFAULT_FILTER_CONFIG.contrast,
      icon: <Contrast className="h-3.5 w-3.5 text-skyOptic" />,
    },
    {
      key: 'sharpness',
      label: 'Sharpness',
      unit: '%',
      min: 0,
      max: 100,
      defaultVal: DEFAULT_FILTER_CONFIG.sharpness,
      icon: <Zap className="h-3.5 w-3.5 text-emeraldScan" />,
    },
  ]

  const advancedSliders: Array<{
    key: 'saturation' | 'sepia' | 'hueRotate'
    label: string
    unit: string
    min: number
    max: number
    defaultVal: number
    icon: React.ReactNode
  }> = [
    {
      key: 'saturation',
      label: 'Saturation',
      unit: '%',
      min: -100,
      max: 100,
      defaultVal: 0,
      icon: <Droplets className="h-3.5 w-3.5 text-skyOptic" />,
    },
    {
      key: 'sepia',
      label: 'Sepia Archive',
      unit: '%',
      min: 0,
      max: 100,
      defaultVal: 0,
      icon: <Flame className="h-3.5 w-3.5 text-amberSignal" />,
    },
    {
      key: 'hueRotate',
      label: 'Hue Rotate',
      unit: '°',
      min: 0,
      max: 360,
      defaultVal: 0,
      icon: <Palette className="h-3.5 w-3.5 text-muted-foreground" />,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header + Auto Optimize */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emeraldScan">
            Optical Enhancer
          </p>
          <h2 className="font-display text-lg font-black uppercase tracking-tight">
            Presets &amp; Tone
          </h2>
        </div>
        <button
          type="button"
          onClick={onResetPage}
          title="Reset current page to default Crisp B&W"
          className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-muted-foreground hover:border-emeraldScan hover:text-foreground"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* 1-Click Smart Presets Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            One-Click Presets
          </span>
          <button
            type="button"
            onClick={() =>
              onApplyPreset({
                brightness: 12,
                contrast: 42,
                saturation: 10,
                sharpness: 30,
                hueRotate: 0,
                sepia: 0,
                invert: false,
                isColor: filters.isColor,
              })
            }
            className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-emeraldScan hover:underline"
          >
            <Wand2 className="h-3 w-3" />
            <span>Auto Optimize</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SCANNER_PRESETS.map((preset) => {
            const active = isSameConfig(filters, preset.config)
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.config)}
                className={`rounded-lg border px-3 py-2 text-left transition-all ${
                  active
                    ? 'border-emeraldScan bg-emeraldScan/10 ring-1 ring-emeraldScan/40'
                    : 'border-border bg-background/60 hover:border-emeraldScan/60'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-mono text-[9px] font-bold uppercase text-muted-foreground">
                    {preset.badge}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: preset.accent }}
                  />
                </div>
                <p className="font-display text-xs font-bold uppercase tracking-tight truncate">
                  {preset.name}
                </p>
              </button>
            )
          })}
        </div>

        {pageCount > 1 && (
          <button
            type="button"
            onClick={handleApplyAll}
            className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-emeraldScan/50 bg-emeraldScan/5 py-2 font-mono text-[11px] font-bold uppercase text-emeraldScan hover:bg-emeraldScan/10 transition-colors"
          >
            <CopyCheck className="h-3.5 w-3.5" />
            <span>
              {appliedAllNotice
                ? `Synced to All ${pageCount} Pages`
                : `Apply Current Settings to All ${pageCount} Pages`}
            </span>
          </button>
        )}
      </div>

      {/* Core Document Sliders */}
      <div className="space-y-4 pt-2 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Core Adjustments
          </span>
          <span className="font-mono text-[9px] text-muted-foreground/70">
            Double-click value to reset
          </span>
        </div>

        {coreSliders.map((s) => (
          <div key={s.key} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {s.icon}
                <Label
                  htmlFor={`slider-${s.key}`}
                  className="text-xs font-semibold text-foreground"
                >
                  {s.label}
                </Label>
              </div>
              <button
                type="button"
                onDoubleClick={() => onUpdateFilter(s.key, s.defaultVal)}
                title="Double-click to reset"
                className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-muted text-foreground tabular-nums hover:bg-emeraldScan/15"
              >
                {filters[s.key]}
                {s.unit}
              </button>
            </div>
            <Slider
              id={`slider-${s.key}`}
              min={s.min}
              max={s.max}
              step={1}
              value={[filters[s.key]]}
              onValueChange={(val) => onUpdateFilter(s.key, val[0])}
            />
          </div>
        ))}

        {/* Primary Color Mode Toggle */}
        <div className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emeraldScan" />
            <div>
              <p className="text-xs font-semibold">Full Color Scan</p>
              <p className="text-[10px] text-muted-foreground">
                Off = Crisp B&amp;W Document Mode
              </p>
            </div>
          </div>
          <Switch
            checked={filters.isColor}
            onCheckedChange={(v) => onUpdateFilter('isColor', v)}
            aria-label="Toggle Full Color"
          />
        </div>
      </div>

      {/* Collapsible Advanced Color & Tone */}
      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          aria-expanded={showAdvanced}
          className="w-full flex items-center justify-between py-1 text-left"
        >
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Fine Color &amp; Tone
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
            {advancedSliders.map((s) => (
              <div key={s.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {s.icon}
                    <Label
                      htmlFor={`slider-${s.key}`}
                      className="text-xs font-semibold text-foreground"
                    >
                      {s.label}
                    </Label>
                  </div>
                  <button
                    type="button"
                    onDoubleClick={() => onUpdateFilter(s.key, s.defaultVal)}
                    title="Double-click to reset"
                    className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-muted text-foreground tabular-nums hover:bg-emeraldScan/15"
                  >
                    {filters[s.key]}
                    {s.unit}
                  </button>
                </div>
                <Slider
                  id={`slider-${s.key}`}
                  min={s.min}
                  max={s.max}
                  step={1}
                  value={[filters[s.key]]}
                  onValueChange={(val) => onUpdateFilter(s.key, val[0])}
                />
              </div>
            ))}

            <div className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <RefreshCcw className="h-3.5 w-3.5 text-pinkCrop" />
                <span className="text-xs font-semibold">Invert / Negative</span>
              </div>
              <Switch
                checked={filters.invert}
                onCheckedChange={(v) => onUpdateFilter('invert', v)}
                aria-label="Toggle Invert Colors"
              />
            </div>
          </div>
        )}
      </div>

      {filters.sharpness > 0 && (
        <p className="rounded-lg bg-muted/70 px-3 py-2 font-mono text-[10px] text-muted-foreground leading-relaxed">
          Sharpness ({filters.sharpness}%) is rendered cleanly at full resolution via Sharp on
          export.
        </p>
      )}
    </div>
  )
}
