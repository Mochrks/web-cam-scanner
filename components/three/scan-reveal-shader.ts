import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Procedural high-DPI document texture + optical emerald laser reveal shader.
 * Renders crisp editorial layout lines, a Bauhaus geometric header mark, and
 * transitions smoothly from a dim, low-contrast warm "raw photo" into a
 * bright 300-DPI crisp scanned sheet as uProgress sweeps across vUv.y.
 */
const fragmentShader = /* glsl */ `
  uniform float uProgress;
  uniform float uLaserPower;
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float rectMask(vec2 uv, vec2 bmin, vec2 bmax) {
    vec2 s = step(bmin, uv) * step(uv, bmax);
    return s.x * s.y;
  }

  void main() {
    vec2 uv = vUv;

    // Procedural editorial document layout (margins 0.10..0.90)
    float ink = 0.0;

    // Top Bauhaus accent bar & logo dot
    float headerBar = rectMask(uv, vec2(0.11, 0.84), vec2(0.62, 0.885));
    float badgeCircle = 1.0 - smoothstep(0.036, 0.040, length((uv - vec2(0.83, 0.86)) * vec2(1.0, 1.42)));
    float subRule = rectMask(uv, vec2(0.11, 0.805), vec2(0.89, 0.812));

    // Geometric mini-poster preview box in upper half
    float frameOuter = rectMask(uv, vec2(0.11, 0.56), vec2(0.46, 0.77));
    float frameInner = rectMask(uv, vec2(0.125, 0.575), vec2(0.445, 0.755));
    float frameBorder = frameOuter - frameInner;
    float innerArc = 1.0 - smoothstep(0.11, 0.115, length((uv - vec2(0.13, 0.58)) * vec2(1.0, 1.42)));
    float posterShape = frameInner * innerArc;

    // Right column specification lines beside box
    float rightLines = 0.0;
    for (int i = 0; i < 6; i++) {
      float y = 0.745 - float(i) * 0.033;
      float w = (i == 0) ? 0.86 : (i == 5 ? 0.72 : 0.88);
      rightLines = max(rightLines, rectMask(uv, vec2(0.51, y - 0.011), vec2(w, y)));
    }

    // Body text rows (lower half)
    float bodyLines = 0.0;
    for (int i = 0; i < 9; i++) {
      float y = 0.49 - float(i) * 0.038;
      float modLen = 0.89 - 0.14 * fract(sin(float(i) * 19.3) * 43.1);
      if (i == 4 || i == 8) modLen = 0.62;
      bodyLines = max(bodyLines, rectMask(uv, vec2(0.11, y - 0.010), vec2(modLen, y)));
    }

    // Signature / verification stamp block bottom-right
    float footerRule = rectMask(uv, vec2(0.11, 0.12), vec2(0.89, 0.126));
    float stamp = rectMask(uv, vec2(0.68, 0.06), vec2(0.89, 0.095));

    ink = max(headerBar, max(subRule, max(frameBorder, max(rightLines, max(bodyLines, footerRule)))));

    // Subtle paper grain
    float grain = (hash(floor(uv * 240.0)) - 0.5) * 0.035;

    // --- RAW PHOTO APPEARANCE (before laser passes) ---
    // Dim warm paper with diagonal ambient shadow and low-contrast muted ink
    float rawShadow = smoothstep(0.15, 0.95, uv.x * 0.65 + (1.0 - uv.y) * 0.55);
    vec3 rawPaper = mix(vec3(0.84, 0.81, 0.76), vec3(0.67, 0.65, 0.63), rawShadow) + grain * 1.4;
    vec3 rawInk = vec3(0.32, 0.33, 0.37);
    vec3 rawColor = mix(rawPaper, rawInk, ink * 0.62);
    rawColor = mix(rawColor, vec3(0.62, 0.52, 0.36), posterShape * 0.55);
    rawColor = mix(rawColor, vec3(0.36, 0.50, 0.58), badgeCircle * 0.55);
    rawColor = mix(rawColor, vec3(0.42, 0.52, 0.46), stamp * 0.5);

    // --- CRISP 300-DPI SCANNED APPEARANCE (after laser passes) ---
    vec3 crispPaper = vec3(0.992, 0.996, 0.992) + grain * 0.25;
    vec3 crispInk = vec3(0.094, 0.110, 0.212);      // Deep Midnight Ink (#181C36)
    vec3 crispAmber = vec3(1.0, 0.659, 0.008);      // Signal Amber
    vec3 crispSky = vec3(0.0, 0.663, 1.0);          // Optic Sky
    vec3 crispEmerald = vec3(0.0, 0.784, 0.510);    // Scan Emerald

    vec3 scanColor = mix(crispPaper, crispInk, ink);
    scanColor = mix(scanColor, crispAmber, posterShape);
    scanColor = mix(scanColor, crispSky, badgeCircle);
    scanColor = mix(scanColor, crispEmerald, stamp);

    // Split threshold swept along document length (top 1.0 -> bottom 0.0)
    float sweepY = 1.0 - clamp(uProgress, 0.0, 1.0);
    float scannedMask = smoothstep(sweepY - 0.012, sweepY + 0.012, uv.y);

    vec3 finalCol = mix(rawColor, scanColor, scannedMask);

    // Optical emerald laser scan band at the sweep line
    float distToLaser = abs(uv.y - sweepY);
    float laserCore = exp(-distToLaser * 110.0) * uLaserPower;
    float laserHalo = exp(-distToLaser * 24.0) * 0.42 * uLaserPower;
    float pulse = 0.92 + 0.08 * sin(uTime * 10.0);
    vec3 laserCol = vec3(0.0, 0.95, 0.65) * (laserCore * 1.45 + laserHalo) * pulse;

    // Only show laser beam when sweep is active inside the page bounds
    float inPage = smoothstep(0.01, 0.06, uProgress) * smoothstep(0.99, 0.94, uProgress);
    finalCol += laserCol * inPage;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

export function createScanRevealMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uProgress: { value: 0.12 },
      uLaserPower: { value: 0.25 },
      uTime: { value: 0 },
    },
    toneMapped: false,
  })
}
