export interface FilterConfig {
  brightness: number // -100..100
  contrast: number // -100..100
  saturation: number // -100..100
  sharpness: number // 0..100
  hueRotate: number // 0..360
  sepia: number // 0..100
  invert: boolean
  isColor: boolean
}

export interface ScannerPreset {
  id: string
  name: string
  badge: string
  accent: string
  config: FilterConfig
}

export const DEFAULT_FILTER_CONFIG: FilterConfig = {
  brightness: 10,
  contrast: 35,
  saturation: 0,
  sharpness: 25,
  hueRotate: 0,
  sepia: 0,
  invert: false,
  isColor: false,
}

export const SCANNER_PRESETS: ScannerPreset[] = [
  {
    id: 'crisp-bw',
    name: 'Crisp B&W',
    badge: 'DOC',
    accent: 'var(--scan-emerald)',
    config: { ...DEFAULT_FILTER_CONFIG },
  },
  {
    id: 'magic-color',
    name: 'Magic Color',
    badge: 'CLR',
    accent: 'var(--optic-sky)',
    config: {
      brightness: 8,
      contrast: 25,
      saturation: 18,
      sharpness: 20,
      hueRotate: 0,
      sepia: 0,
      invert: false,
      isColor: true,
    },
  },
  {
    id: 'receipt',
    name: 'Receipt Hi-Con',
    badge: 'RCP',
    accent: 'var(--signal-amber)',
    config: {
      brightness: 15,
      contrast: 55,
      saturation: 0,
      sharpness: 40,
      hueRotate: 0,
      sepia: 0,
      invert: false,
      isColor: false,
    },
  },
  {
    id: 'warm-sepia',
    name: 'Warm Archive',
    badge: 'ARC',
    accent: 'var(--signal-amber)',
    config: {
      brightness: 5,
      contrast: 20,
      saturation: 0,
      sharpness: 15,
      hueRotate: 0,
      sepia: 50,
      invert: false,
      isColor: true,
    },
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    badge: 'NEG',
    accent: 'var(--crop-pink)',
    config: {
      brightness: 5,
      contrast: 25,
      saturation: 0,
      sharpness: 20,
      hueRotate: 0,
      sepia: 0,
      invert: true,
      isColor: false,
    },
  },
  {
    id: 'original',
    name: 'Original',
    badge: 'RAW',
    accent: 'var(--ink)',
    config: {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      sharpness: 0,
      hueRotate: 0,
      sepia: 0,
      invert: false,
      isColor: true,
    },
  },
]
