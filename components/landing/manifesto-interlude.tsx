'use client'

import { ScanLine, Sparkles, ShieldCheck, FileText } from 'lucide-react'

const LEFT_CALLOUTS = [
  {
    icon: <ScanLine className="h-4 w-4 text-[#4ae0aa]" />,
    dot: 'bg-[#17b883]',
    title: 'Precision Framing',
    desc: 'Four-corner alignment & lossless ±90° rotation.',
  },
  {
    icon: <Sparkles className="h-4 w-4 text-[#6cb6ef]" />,
    dot: 'bg-[#2f7bb5]',
    title: 'Optical Clarity',
    desc: 'Balanced linear contrast with crisp text sharpening.',
  },
]

const RIGHT_CALLOUTS = [
  {
    icon: <ShieldCheck className="h-4 w-4 text-[#f0b455]" />,
    dot: 'bg-[#d48c24]',
    title: 'Private On-Device',
    desc: 'Processed right in your browser—files never leave.',
  },
  {
    icon: <FileText className="h-4 w-4 text-[#4ae0aa]" />,
    dot: 'bg-[#17b883]',
    title: 'Ready-to-Share PDF',
    desc: 'Bundle multi-page scans into A4 PDF, ZIP, PNG, or JPG.',
  },
]

/**
 * STAGE 3: Calm Deep Matte Studio Slate Optical Showcase
 *   Backdrop (z-0):     Ambient emerald-slate spotlight + subtle architectural framing reticle
 *   Top Band (z-20):    Restrained tonal echo "CRISP" wordmark
 *   Side Wings (z-20):  Balanced matte-glass hardware callout cards (lg+ only, never touch center 3D rig)
 *   Center Band (open): Fixed z-10 3D Exploded Optical Scanner + Glowing Emerald Laser Sweep
 *   Bottom Band (z-20): Concise caption card + scroll progress bar (all fade cleanly before unpinning)
 */
export function ManifestoInterlude() {
  return (
    <section
      id="manifesto"
      data-stage="manifesto"
      className="manifesto-section relative z-0 min-h-[220vh] bg-[#171c28] text-white border-t border-white/10"
    >
      <div className="sticky top-0 h-screen flex flex-col items-center justify-between pt-20 pb-8 sm:pt-24 sm:pb-10 px-4 text-center overflow-hidden">
        {/* STUDIO BACKDROP (z-0 behind z-10 3D Canvas): Soft Radial Spotlight + Subtle Optical Grid */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          {/* Calm radial emerald/slate theater glow directly behind the 3D rig */}
          <div
            className="mf-halo absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[620px] w-[620px] sm:h-[780px] sm:w-[780px] rounded-full opacity-80"
            style={{
              background:
                'radial-gradient(circle, rgba(15,157,110,0.18) 0%, rgba(47,123,181,0.08) 42%, rgba(23,28,40,0) 72%)',
            }}
          />

          {/* Subtle architectural dot/line grid */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage:
                'radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 100%)',
            }}
          />

          {/* Subtle concentric optical calibration rings behind the 3D rig */}
          <div className="mf-ring absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[380px] sm:h-[520px] sm:w-[520px] rounded-full border border-white/[0.07]" />
          <div className="mf-ring absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[540px] sm:h-[700px] sm:w-[700px] rounded-full border border-dashed border-[#4ae0aa]/15" />

          {/* Corner optical registration L-brackets framing the studio viewport */}
          <span className="absolute top-12 left-8 sm:left-12 h-6 w-6 border-l-2 border-t-2 border-white/20" />
          <span className="absolute top-12 right-8 sm:right-12 h-6 w-6 border-r-2 border-t-2 border-white/20" />
          <span className="absolute bottom-12 left-8 sm:left-12 h-6 w-6 border-l-2 border-b-2 border-white/20" />
          <span className="absolute bottom-12 right-8 sm:right-12 h-6 w-6 border-r-2 border-b-2 border-white/20" />
        </div>

        {/* TOP BAND (z-20): Restrained Tonal Echo Typography */}
        <div className="relative z-20 flex flex-col items-center">
          <div className="relative inline-block select-none">
            <span
              className="mf-echo-3 echo-layer pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8vw,6.8rem)] text-white/15"
              style={{ ['--echo-stroke' as string]: '#171c28' }}
              aria-hidden="true"
            >
              CRISP
            </span>
            <span
              className="mf-echo-2 echo-layer pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8vw,6.8rem)] text-[#2f7bb5]/55"
              style={{ ['--echo-stroke' as string]: '#171c28' }}
              aria-hidden="true"
            >
              CRISP
            </span>
            <span
              className="mf-echo-1 echo-layer pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8vw,6.8rem)] text-[#0f9d6e]/85"
              style={{ ['--echo-stroke' as string]: '#171c28' }}
              aria-hidden="true"
            >
              CRISP
            </span>
            <h2 className="relative z-10 font-display font-black uppercase leading-[0.84] tracking-[-0.03em] text-[clamp(3.2rem,8vw,6.8rem)] text-white">
              CRISP
            </h2>
          </div>
        </div>

        {/* LEFT & RIGHT BALANCED SIDE CALLOUTS (lg+, strictly outside center 3D theater) */}
        <div className="pointer-events-none hidden lg:flex flex-col gap-5 absolute left-6 xl:left-14 top-1/2 -translate-y-1/2 z-20 w-[224px] xl:w-[252px] text-left">
          {LEFT_CALLOUTS.map((card) => (
            <div
              key={card.title}
              className="mf-side-l rounded-2xl border border-white/12 bg-[#1c2334]/85 backdrop-blur-md p-4 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 border border-white/10">
                  {card.icon}
                </span>
                <span className={`h-2 w-2 rounded-full ${card.dot}`} />
              </div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white mb-1">
                {card.title}
              </h3>
              <p className="text-xs text-white/65 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="pointer-events-none hidden lg:flex flex-col gap-5 absolute right-6 xl:right-14 top-1/2 -translate-y-1/2 z-20 w-[224px] xl:w-[252px] text-left">
          {RIGHT_CALLOUTS.map((card) => (
            <div
              key={card.title}
              className="mf-side-r rounded-2xl border border-white/12 bg-[#1c2334]/85 backdrop-blur-md p-4 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 border border-white/10">
                  {card.icon}
                </span>
                <span className={`h-2 w-2 rounded-full ${card.dot}`} />
              </div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white mb-1">
                {card.title}
              </h3>
              <p className="text-xs text-white/65 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        {/* CENTER OPEN STAGE: Reserved strictly for Fixed z-10 3D Exploded Scanner */}
        <div className="flex-1 w-full pointer-events-none" aria-hidden="true" />

        {/* BOTTOM BAND (z-20): Concise Caption + Kinetic Scan Pass Progress Hairline */}
        <div className="mf-caption relative z-20 flex flex-col items-center gap-3 w-full max-w-xl">
          <p className="w-full rounded-2xl border border-white/15 bg-[#1e2536]/90 backdrop-blur-md text-white/90 px-6 py-3.5 text-sm sm:text-base font-medium leading-relaxed shadow-xl">
            Clean alignment, crisp contrast, and print-ready clarity in one pass.
          </p>
          <div className="h-1 w-40 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
            <div className="mf-progress-bar h-full w-full origin-left scale-x-0 rounded-full bg-[#17b883]" />
          </div>
        </div>
      </div>
    </section>
  )
}
