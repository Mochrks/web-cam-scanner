'use client'

import { ArrowUpRight } from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    badge: 'Upload',
    title: 'DROP OR CAPTURE',
    desc: 'Add up to 20 pages from your device or capture directly with your camera.',
  },
  {
    badge: 'Crop',
    title: 'ALIGN & ROTATE',
    desc: 'Drag four corners with touch or mouse, snap to A4 or ID ratios, and straighten orientation.',
  },
  {
    badge: 'Enhance',
    title: 'PICK A PRESET',
    desc: 'Apply clean presets, compare Before & After side-by-side, and refine tone per page.',
  },
  {
    badge: 'Export',
    title: 'DOWNLOAD BUNDLE',
    desc: 'Name your file and save as a multi-page PDF, ZIP archive, PNG, or JPG.',
  },
]

const KPI_BLOCKS = [
  {
    value: '300',
    unit: 'DPI',
    label: 'Print-ready clarity',
    cardClass: 'bg-card text-foreground',
    accent: 'text-emeraldScan',
    cut: '',
  },
  {
    value: '20',
    unit: 'MAX',
    label: 'Pages per batch',
    cardClass: 'bg-[#e9edf1] dark:bg-[#1a2232] text-foreground',
    accent: 'text-skyOptic',
    cut: '',
  },
  {
    value: '2H',
    unit: 'AUTO',
    label: 'Private auto-delete',
    cardClass: 'bg-[#171c28] text-white',
    accent: 'text-[#4ae0aa]',
    cut: 'quarter-cut-tr',
  },
]

const USE_CASES = [
  {
    quote:
      '“I dropped 14 pages of handwritten notes, applied Crisp B&W to all pages, and exported one clean A4 PDF in seconds.”',
    who: 'Students',
    meta: 'Notes & Assignments',
    cardClass: 'bg-white dark:bg-[#1b2232] text-foreground border-border',
    dot: 'var(--scan-emerald)',
  },
  {
    quote:
      '“No logins, no installs, and files auto-delete after two hours. Signed agreements look freshly printed.”',
    who: 'Office Teams',
    meta: 'Contracts & Invoices',
    cardClass: 'bg-[#e9edf1] dark:bg-[#222a3d] text-foreground border-border',
    dot: 'var(--optic-sky)',
  },
  {
    quote:
      '“Receipt Hi-Con brings faint thermal ink right back into sharp black-and-white before archiving.”',
    who: 'Freelancers',
    meta: 'Receipts & Records',
    cardClass: 'bg-[#171c28] text-white border-[#171c28]',
    dot: 'var(--signal-amber)',
  },
]

export function WorkflowAndMetrics() {
  return (
    <div className="relative z-20">
      {/* WORKFLOW */}
      <section
        id="workflow"
        data-stage="workflow"
        className="bg-[#e9edf1] dark:bg-[#141926] text-foreground border-t border-border py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <h2 className="font-display text-4xl sm:text-6xl font-black uppercase leading-[0.92] tracking-tight">
                FROM PHOTO
                <br />
                TO CLEAN PDF
              </h2>
              <p className="text-base text-muted-foreground font-medium leading-relaxed max-w-sm">
                Four simple steps from raw camera shot to print-ready output.
              </p>
              <a
                href="#upload-hub"
                className="pill-btn h-12 px-6 bg-emeraldScan text-white text-sm hover:brightness-110"
              >
                <span>Open Scanner</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="lg:col-span-7">
              <div data-roll-list className="relative pl-14 sm:pl-20 space-y-14">
                <div
                  className="absolute left-5 sm:left-7 top-2 bottom-2 w-0.5 bg-ink/15 dark:bg-white/15"
                  aria-hidden="true"
                />

                {/* Calm 4-Quadrant Rolling Disc */}
                <div
                  className="pr-disc absolute left-0 sm:left-2 top-0 h-11 w-11 rounded-full overflow-hidden border-2 border-[#171c28] dark:border-white/30 grid grid-cols-2 shadow-md"
                  aria-hidden="true"
                >
                  <span className="bg-white" />
                  <span className="bg-[#171c28]" />
                  <span className="bg-[#171c28]" />
                  <span className="bg-emeraldScan" />
                </div>

                {WORKFLOW_STEPS.map((step) => (
                  <div
                    key={step.badge}
                    className="pr-step transition-opacity duration-500 opacity-50 [&.is-on]:opacity-100"
                  >
                    <span className="inline-block rounded-full bg-[#171c28] text-white dark:bg-emeraldScan dark:text-[#0f131d] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider mb-3">
                      {step.badge}
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight mb-2">
                      {step.title}
                    </h3>
                    <p className="text-base text-muted-foreground font-medium leading-relaxed max-w-lg">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN KPI ROW */}
      <section className="bg-paper dark:bg-[#0f131d] border-t border-border py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div
            data-turn-in
            className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-border overflow-hidden shadow-sm divide-y md:divide-y-0 md:divide-x divide-border"
          >
            {KPI_BLOCKS.map((kpi) => (
              <div
                key={kpi.unit}
                className={`${kpi.cardClass} p-8 sm:p-10 min-h-[190px] flex flex-col justify-between ${kpi.cut}`}
              >
                <div className="font-display text-6xl sm:text-7xl font-black leading-none tracking-tight">
                  {kpi.value}
                  <span className={`text-2xl sm:text-3xl ml-1.5 ${kpi.accent}`}>
                    {kpi.unit}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-medium leading-snug opacity-80">
                  {kpi.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="bg-[#e9edf1] dark:bg-[#141926] text-foreground border-t border-border py-24 lg:py-28">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl sm:text-5xl font-black uppercase tracking-tight">
              MADE FOR REAL WORK
            </h2>
          </div>

          <div data-stack className="space-y-8">
            {USE_CASES.map((card, i) => (
              <article
                key={card.who}
                className={`vo-card sticky rounded-2xl border p-8 sm:p-10 quarter-cut-br overflow-hidden shadow-lg ${card.cardClass}`}
                style={{ top: `${88 + i * 18}px` }}
              >
                <div
                  className="absolute right-0 top-0 h-14 w-14 rounded-bl-full opacity-85"
                  style={{ backgroundColor: card.dot }}
                  aria-hidden="true"
                />
                <blockquote className="font-display text-2xl sm:text-3xl font-bold leading-[1.22] max-w-2xl mb-8 pr-12">
                  {card.quote}
                </blockquote>
                <div className="font-mono text-sm">
                  <p className="font-black uppercase tracking-wider">{card.who}</p>
                  <p className="opacity-65">{card.meta}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
