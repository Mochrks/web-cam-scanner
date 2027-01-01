'use client'

import { ContactShadows, Environment, Lightformer } from '@react-three/drei'

/**
 * Self-contained procedural studio lighting rig (zero external HDRI network calls).
 */
export function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.45} color="#eef4fa" />

      {/* Main crisp key light casting soft contact shadows */}
      <directionalLight
        position={[4.5, 7.5, 5.0]}
        intensity={1.9}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
      />

      {/* Cool optic-sky fill light on left flank */}
      <directionalLight
        position={[-5.0, 3.5, 2.5]}
        intensity={0.75}
        color="#bfe8ff"
      />

      {/* Subtle emerald rim light from rear */}
      <pointLight
        position={[0.5, 2.2, -3.5]}
        intensity={1.4}
        distance={9}
        color="#00c882"
      />

      {/* Procedural studio softbox reflections for satin chrome & glass platen */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffffff"
          scale={[8, 4, 1]}
          position={[0, 6, 2]}
          rotation={[Math.PI / 2.2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#d8f2ff"
          scale={[6, 3, 1]}
          position={[-6, 2, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          color="#00c882"
          scale={3}
          position={[5, 3, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#fff3d6"
          scale={[5, 2, 1]}
          position={[4, 1.5, 5]}
          rotation={[0, -Math.PI / 4, 0]}
        />
      </Environment>

      <ContactShadows
        position={[0, -0.02, 0]}
        opacity={0.32}
        scale={7.5}
        blur={2.2}
        far={3.5}
        resolution={256}
        color="#181c36"
      />
    </>
  )
}
