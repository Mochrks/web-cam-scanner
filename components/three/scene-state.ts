/**
 * Mutable ref-like state bridged directly between GSAP ScrollTrigger and R3F useFrame.
 * Keeping this outside React state guarantees 0 React re-renders during 60fps scroll.
 */
export interface ScannerSceneState {
  camX: number
  camY: number
  camZ: number
  lookX: number
  lookY: number
  lookZ: number
  // Desktop X framing offset (-1.15 = Left Hero Window, +1.15 = Right Philosophy Window, 0 = Centered Manifesto)
  rigPosX: number
  rigPosY: number
  rigRotX: number
  rigRotY: number
  rigRotZ: number
  explode: number       // Vertical exploded view (Stage 3 Manifesto)
  gantryPos: number     // -1 (back) to +1 (front) along document length
  laserPower: number    // 0..1 laser beam & glow sheet intensity
  cornerLock: number    // 0 (expanded) to 1 (locked tight on doc corners)
  scanReveal: number    // 0 (raw) to 1 (crisp scanned document shader)
  outputFan: number     // 0 (tucked) to 1 (3-page fanned stack)
  lensSpin: number      // Radians rotation for lens focus turret
  canvasOpacity: number // 0..1 visibility (1 in 3D acts, 0 behind dense reading sections)
}

export const INITIAL_SCANNER_STATE: ScannerSceneState = {
  camX: 2.2,
  camY: 2.85,
  camZ: 4.9,
  lookX: 0.0,
  lookY: 0.0,
  lookZ: 0.0,
  rigPosX: -1.18,
  rigPosY: 0.16,
  rigRotX: 0.1,
  rigRotY: -0.45,
  rigRotZ: 0.0,
  explode: 0,
  gantryPos: -0.78,
  laserPower: 0.45,
  cornerLock: 0.35,
  scanReveal: 0.2,
  outputFan: 0,
  lensSpin: 0,
  canvasOpacity: 1,
}

export const scannerSceneState: ScannerSceneState = { ...INITIAL_SCANNER_STATE }

export function resetScannerSceneState(): void {
  Object.assign(scannerSceneState, INITIAL_SCANNER_STATE)
}
