'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { INITIAL_SCANNER_STATE, scannerSceneState } from './scene-state'
import { createScanRevealMaterial } from './scan-reveal-shader'

const MODEL_URL = '/models/scanner-rig.glb'
// Compact architectural scale so full 3D scanner sits neatly inside each dedicated stage window
const RIG_SCALE = 5.4

interface PartHandles {
  base?: THREE.Object3D
  platen?: THREE.Object3D
  document?: THREE.Object3D
  pinTL?: THREE.Object3D
  pinTR?: THREE.Object3D
  pinBR?: THREE.Object3D
  pinBL?: THREE.Object3D
  rails?: THREE.Object3D
  gantry?: THREE.Object3D
  lens?: THREE.Object3D
  out1?: THREE.Object3D
  out2?: THREE.Object3D
  out3?: THREE.Object3D
  laserMat?: THREE.MeshStandardMaterial
}

function findNode(root: THREE.Object3D, candidates: string[]): THREE.Object3D | undefined {
  for (const name of candidates) {
    const exact = root.getObjectByName(name)
    if (exact) return exact
  }
  let match: THREE.Object3D | undefined
  root.traverse((obj) => {
    if (match) return
    const lower = obj.name.toLowerCase()
    for (const c of candidates) {
      if (lower.includes(c.toLowerCase())) {
        match = obj
        return
      }
    }
  })
  return match
}

export function ScannerRig() {
  const { scene } = useGLTF(MODEL_URL)
  const { camera } = useThree()

  const rootGroupRef = useRef<THREE.Group>(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const lookTargetRef = useRef(
    new THREE.Vector3(
      INITIAL_SCANNER_STATE.lookX,
      INITIAL_SCANNER_STATE.lookY,
      INITIAL_SCANNER_STATE.lookZ
    )
  )
  const laserGlowRef = useRef<THREE.Mesh>(null)
  // Critically damped mirror of all mechanical sub-part channels so every part glides in lockstep
  const smoothPartsRef = useRef({
    explode: INITIAL_SCANNER_STATE.explode,
    gantryPos: INITIAL_SCANNER_STATE.gantryPos,
    laserPower: INITIAL_SCANNER_STATE.laserPower,
    cornerLock: INITIAL_SCANNER_STATE.cornerLock,
    scanReveal: INITIAL_SCANNER_STATE.scanReveal,
    outputFan: INITIAL_SCANNER_STATE.outputFan,
    lensSpin: INITIAL_SCANNER_STATE.lensSpin,
  })

  // Clone scene so remounts stay isolated & clean on unmount
  const clonedScene = useMemo(() => scene.clone(true), [scene])
  const scanShaderMat = useMemo(() => createScanRevealMaterial(), [])

  // Track initial local positions of every animatable sub-part so offsets stay deterministic
  const initialPosRef = useRef<Map<THREE.Object3D, THREE.Vector3>>(new Map())
  const handlesRef = useRef<PartHandles>({})

  useEffect(() => {
    const handles: PartHandles = {
      base: findNode(clonedScene, ['base', 'base_bed']),
      platen: findNode(clonedScene, ['platen', 'glass_platen']),
      document: findNode(clonedScene, ['document', 'document_sheet']),
      pinTL: findNode(clonedScene, ['pin_tl', 'corner_pin_tl']),
      pinTR: findNode(clonedScene, ['pin_tr', 'corner_pin_tr']),
      pinBR: findNode(clonedScene, ['pin_br', 'corner_pin_br']),
      pinBL: findNode(clonedScene, ['pin_bl', 'corner_pin_bl']),
      rails: findNode(clonedScene, ['rails', 'gantry_rails']),
      gantry: findNode(clonedScene, ['gantry', 'gantry_bridge']),
      lens: findNode(clonedScene, ['lens', 'lens_housing']),
      out1: findNode(clonedScene, ['out_1', 'output_sheet_1']),
      out2: findNode(clonedScene, ['out_2', 'output_sheet_2']),
      out3: findNode(clonedScene, ['out_3', 'output_sheet_3']),
    }

    const posMap = new Map<THREE.Object3D, THREE.Vector3>()
    Object.values(handles).forEach((obj) => {
      if (obj && obj instanceof THREE.Object3D) {
        posMap.set(obj, obj.position.clone())
      }
    })

    // Upgrade shadows + enhance optical glass & emissive emerald laser bar
    clonedScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      child.castShadow = true
      child.receiveShadow = true

      const mat = child.material
      if (mat instanceof THREE.MeshStandardMaterial) {
        const matName = (mat.name || '').toLowerCase()
        if (matName.includes('laser')) {
          const clonedMat = mat.clone()
          clonedMat.color = new THREE.Color('#00f5a8')
          clonedMat.emissive = new THREE.Color('#00c882')
          clonedMat.emissiveIntensity = 2.0
          clonedMat.toneMapped = false
          child.material = clonedMat
          handles.laserMat = clonedMat
        } else if (matName === 'optical_glass' || matName === 'coated_lens') {
          const physMat = new THREE.MeshPhysicalMaterial({
            color: matName === 'coated_lens' ? new THREE.Color('#3b9eff') : new THREE.Color('#d8f4ff'),
            transparent: true,
            opacity: matName === 'coated_lens' ? 0.55 : 0.34,
            roughness: 0.05,
            metalness: 0.05,
            ior: 1.52,
            reflectivity: 0.9,
          })
          child.material = physMat
          child.castShadow = false
        }
      }
    })

    // Attach procedural ScanRevealShader sheet pixel-perfectly atop the document_sheet mesh
    const docNode = handles.document
    let docMesh: THREE.Mesh | null = null
    if (docNode) {
      docNode.traverse((obj) => {
        if (!docMesh && obj instanceof THREE.Mesh) docMesh = obj
      })
    }

    let shaderPlane: THREE.Mesh | null = null
    if (docMesh) {
      const targetMesh = docMesh as THREE.Mesh
      targetMesh.geometry.computeBoundingBox()
      const bbox = targetMesh.geometry.boundingBox
      if (bbox) {
        const size = new THREE.Vector3()
        const center = new THREE.Vector3()
        bbox.getSize(size)
        bbox.getCenter(center)

        const geo = new THREE.PlaneGeometry(size.x * 0.985, size.z * 0.985)
        shaderPlane = new THREE.Mesh(geo, scanShaderMat)
        shaderPlane.rotation.x = -Math.PI / 2
        shaderPlane.position.set(center.x, bbox.max.y + 0.0004, center.z)
        shaderPlane.name = 'procedural_scan_overlay'
        targetMesh.add(shaderPlane)
      }
    }

    handlesRef.current = handles
    initialPosRef.current = posMap

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      if (shaderPlane && docMesh) {
        ;(docMesh as THREE.Mesh).remove(shaderPlane)
        shaderPlane.geometry.dispose()
      }
      scanShaderMat.dispose()
      clonedScene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material?.dispose()
          }
        }
      })
    }
  }, [clonedScene, scanShaderMat])

  useFrame((state, delta) => {
    const s = scannerSceneState
    const m = smoothPartsRef.current
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    // Uniform frame-rate-independent damping across camera, rig, and every moving sub-part
    const camLambda = 7.5
    const partLambda = 8.5

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      s.camX + pointerRef.current.x * 0.16,
      camLambda,
      dt
    )
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      s.camY + pointerRef.current.y * 0.1,
      camLambda,
      dt
    )
    camera.position.z = THREE.MathUtils.damp(camera.position.z, s.camZ, camLambda, dt)

    lookTargetRef.current.x = THREE.MathUtils.damp(lookTargetRef.current.x, s.lookX, camLambda, dt)
    lookTargetRef.current.y = THREE.MathUtils.damp(lookTargetRef.current.y, s.lookY, camLambda, dt)
    lookTargetRef.current.z = THREE.MathUtils.damp(lookTargetRef.current.z, s.lookZ, camLambda, dt)
    camera.lookAt(lookTargetRef.current)

    // Damp every mechanical channel so gantry, lens, explode, corner pins, and shader stay silky & locked
    m.explode = THREE.MathUtils.damp(m.explode, s.explode, partLambda, dt)
    m.gantryPos = THREE.MathUtils.damp(m.gantryPos, s.gantryPos, partLambda, dt)
    m.laserPower = THREE.MathUtils.damp(m.laserPower, s.laserPower, partLambda, dt)
    m.cornerLock = THREE.MathUtils.damp(m.cornerLock, s.cornerLock, partLambda, dt)
    m.scanReveal = THREE.MathUtils.damp(m.scanReveal, s.scanReveal, partLambda, dt)
    m.outputFan = THREE.MathUtils.damp(m.outputFan, s.outputFan, partLambda, dt)
    m.lensSpin = THREE.MathUtils.damp(m.lensSpin, s.lensSpin, partLambda, dt)

    // Root rig subtle float + responsive viewport framing (keep rig strictly inside dedicated stage windows)
    if (rootGroupRef.current) {
      const isNarrow = state.size.width < 1024
      const targetPosX = isNarrow ? 0.0 : s.rigPosX
      // Only lift on narrow screens in Hero (when rigPosX is offset left); keep Manifesto dead-center
      const targetPosY = isNarrow && s.rigPosX < -0.5 ? s.rigPosY + 0.32 : s.rigPosY
      const floatY = Math.sin(t * 1.1) * 0.02
      rootGroupRef.current.position.x = THREE.MathUtils.damp(
        rootGroupRef.current.position.x,
        targetPosX,
        camLambda,
        dt
      )
      rootGroupRef.current.position.y = THREE.MathUtils.damp(
        rootGroupRef.current.position.y,
        targetPosY + floatY,
        camLambda,
        dt
      )
      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.x,
        s.rigRotX + pointerRef.current.y * 0.035,
        camLambda,
        dt
      )
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        s.rigRotY + pointerRef.current.x * 0.05,
        camLambda,
        dt
      )
      rootGroupRef.current.rotation.z = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.z,
        s.rigRotZ,
        camLambda,
        dt
      )
    }

    const h = handlesRef.current
    const init = initialPosRef.current
    const exp = m.explode

    // 1. Vertical Exploded View offsets (in Sculta meter space before RIG_SCALE)
    if (h.base && init.has(h.base)) {
      h.base.position.y = init.get(h.base)!.y - exp * 0.024
    }
    if (h.platen && init.has(h.platen)) {
      h.platen.position.y = init.get(h.platen)!.y + exp * 0.026
    }
    if (h.document && init.has(h.document)) {
      h.document.position.y = init.get(h.document)!.y + exp * 0.052
    }

    // 2. Moving optical gantry sweep along Z (glTF maps Sculta Y to -Z)
    const gantrySweepZ = m.gantryPos * 0.105
    if (h.gantry && init.has(h.gantry)) {
      const p0 = init.get(h.gantry)!
      h.gantry.position.y = p0.y + exp * 0.088
      h.gantry.position.z = p0.z + gantrySweepZ
    }
    if (h.lens && init.has(h.lens)) {
      const p0 = init.get(h.lens)!
      h.lens.position.y = p0.y + exp * 0.135
      h.lens.position.z = p0.z + gantrySweepZ
      h.lens.rotation.y = m.lensSpin + t * 0.12
    }

    // 3. Four Modulo Corner Pins — stay strictly inside glass bay, snap tight onto document corners
    const spread = (1.0 - m.cornerLock) * 0.009
    const pinLift = exp * 0.068 + (1.0 - m.cornerLock) * 0.006
    if (h.pinTL && init.has(h.pinTL)) {
      const p = init.get(h.pinTL)!
      h.pinTL.position.set(p.x - spread, p.y + pinLift, p.z - spread)
    }
    if (h.pinTR && init.has(h.pinTR)) {
      const p = init.get(h.pinTR)!
      h.pinTR.position.set(p.x + spread, p.y + pinLift, p.z - spread)
    }
    if (h.pinBR && init.has(h.pinBR)) {
      const p = init.get(h.pinBR)!
      h.pinBR.position.set(p.x + spread, p.y + pinLift, p.z + spread)
    }
    if (h.pinBL && init.has(h.pinBL)) {
      const p = init.get(h.pinBL)!
      h.pinBL.position.set(p.x - spread, p.y + pinLift, p.z + spread)
    }

    // 4. Output Batch Stack fan-out
    const fan = m.outputFan
    if (h.out1 && init.has(h.out1)) {
      const p = init.get(h.out1)!
      h.out1.position.set(p.x - fan * 0.024, p.y + fan * 0.015, p.z - fan * 0.082)
      h.out1.rotation.y = fan * 0.14
    }
    if (h.out2 && init.has(h.out2)) {
      const p = init.get(h.out2)!
      h.out2.position.set(p.x, p.y + fan * 0.03, p.z - fan * 0.102)
      h.out2.rotation.y = 0
    }
    if (h.out3 && init.has(h.out3)) {
      const p = init.get(h.out3)!
      h.out3.position.set(p.x + fan * 0.024, p.y + fan * 0.046, p.z - fan * 0.122)
      h.out3.rotation.y = -fan * 0.14
    }

    // 5. Laser emitter glow & procedural GLSL scan shader uniforms
    if (h.laserMat) {
      h.laserMat.emissiveIntensity = 0.6 + m.laserPower * 3.0
    }
    if (laserGlowRef.current) {
      laserGlowRef.current.position.z = gantrySweepZ * RIG_SCALE
      laserGlowRef.current.position.y = (0.031 + exp * 0.072) * RIG_SCALE
      const mat = laserGlowRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = m.laserPower * 0.28
    }

    scanShaderMat.uniforms.uProgress.value = m.scanReveal
    scanShaderMat.uniforms.uLaserPower.value = m.laserPower
    scanShaderMat.uniforms.uTime.value = t
  })

  return (
    <group
      ref={rootGroupRef}
      position={[INITIAL_SCANNER_STATE.rigPosX, INITIAL_SCANNER_STATE.rigPosY, 0]}
      rotation={[
        INITIAL_SCANNER_STATE.rigRotX,
        INITIAL_SCANNER_STATE.rigRotY,
        INITIAL_SCANNER_STATE.rigRotZ,
      ]}
    >
      <primitive object={clonedScene} scale={RIG_SCALE} />

      {/* Additive emerald optical light curtain sweeping beneath gantry bar */}
      <mesh ref={laserGlowRef} position={[0, 0.18, 0]}>
        <planeGeometry args={[0.92, 0.1]} />
        <meshBasicMaterial
          color="#00e699"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

useGLTF.preload(MODEL_URL)
