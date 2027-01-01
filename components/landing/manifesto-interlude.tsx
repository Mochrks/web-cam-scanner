'use client'

/**
 * STAGE 3: Calm Deep Matte Studio Slate
 * 3 non-overlapping vertical bands:
 *   Top Band (z-20):    Clean tonal echo "CRISP" wordmark
 *   Center Band (open): 3D Exploded Optical Scanner + Glowing Emerald Laser Sweep
 *   Bottom Band (z-20): Concise caption card (fades cleanly before unpinning)
 */
export function ManifestoInterlude() {
  return (
    <section
      id="manifesto"
      data-stage="manifesto"
      className="manifesto-section relative z-0 min-h-[220vh] bg-[#171c28] text-white border-t border-white/10"
    >
      <div className="sticky top-0 h-screen flex flex-col items-center justify-between pt-20 pb-8 sm:pt-24 sm:pb-10 px-4 text-center overflow-hidden">
        {/* TOP BAND (z-20): Restrained Tonal Echo Typography */}
        <div className="relative z-20 flex flex-col items-center">
          <div className="relative inline-block select-none">
            <span
              className="mf-echo-3 echo-layer pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8.2vw,7rem)] text-white/15"
              style={{ ['--echo-stroke' as string]: '#171c28' }}
              aria-hidden="true"
            >
              CRISP
            </span>
            <span
              className="mf-echo-2 echo-layer pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8.2vw,7rem)] text-[#2f7bb5]/55"
              style={{ ['--echo-stroke' as string]: '#171c28' }}
              aria-hidden="true"
            >
              CRISP
            </span>
            <span
              className="mf-echo-1 echo-layer pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8.2vw,7rem)] text-[#0f9d6e]/85"
              style={{ ['--echo-stroke' as string]: '#171c28' }}
              aria-hidden="true"
            >
              CRISP
            </span>
            <h2 className="relative z-10 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8.2vw,7rem)] text-white">
              CRISP
            </h2>
          </div>
        </div>

        {/* CENTER OPEN STAGE: Reserved strictly for Fixed z-10 3D Exploded Scanner */}
        <div className="flex-1 w-full pointer-events-none" aria-hidden="true" />

        {/* BOTTOM BAND (z-20): Clean Minimal Caption */}
        <p className="mf-caption relative z-20 max-w-xl rounded-2xl border border-white/15 bg-[#1e2536] text-white/90 px-6 py-3.5 text-sm sm:text-base font-medium leading-relaxed shadow-xl">
          Clean alignment, crisp contrast, and print-ready clarity in one pass.
        </p>
      </div>
    </section>
  )
}
