'use client'

const MOSAIC_ITEMS = [
  {
    title: 'Lecture Notes',
    meta: 'Crisp B&W',
    from: 'l',
    cardClass: 'bg-card text-foreground border-border',
    accent: 'var(--scan-emerald)',
    colSpan: 'md:col-span-5',
  },
  {
    title: 'Signed Contracts',
    meta: 'A4 Ready PDF',
    from: 'u',
    cardClass: 'bg-[#171c28] text-white border-[#171c28]',
    accent: 'var(--scan-emerald)',
    colSpan: 'md:col-span-7',
  },
  {
    title: 'Thermal Receipts',
    meta: 'High Contrast',
    from: 'r',
    cardClass: 'bg-[#eaeef2] dark:bg-[#1c2333] text-foreground border-border',
    accent: 'var(--signal-amber)',
    colSpan: 'md:col-span-4',
  },
  {
    title: 'Color Diagrams',
    meta: 'Magic Color',
    from: 'd',
    cardClass: 'bg-card text-foreground border-border',
    accent: 'var(--optic-sky)',
    colSpan: 'md:col-span-4',
  },
  {
    title: 'Batch Archives',
    meta: 'Multi-Page ZIP / PDF',
    from: 'r',
    cardClass: 'bg-[#eaeef2] dark:bg-[#1c2333] text-foreground border-border',
    accent: 'var(--crop-pink)',
    colSpan: 'md:col-span-4',
  },
]

const RISO_PRESETS = [
  {
    name: 'Crisp B&W',
    role: 'Clean black & white text for everyday documents',
    plate: '#dceee7',
    plateBorder: '#0f9d6e',
    inkBg: '#ffffff',
    inkFg: '#171c28',
  },
  {
    name: 'Magic Color',
    role: 'Balanced vibrancy for charts, stamps, and slides',
    plate: '#dfeaf4',
    plateBorder: '#2f7bb5',
    inkBg: '#f9fcff',
    inkFg: '#173854',
  },
  {
    name: 'Warm Archive',
    role: 'Soft warm tone for vintage paper and books',
    plate: '#f2eadc',
    plateBorder: '#d48c24',
    inkBg: '#fcf8f0',
    inkFg: '#4c3518',
  },
  {
    name: 'Blueprint',
    role: 'High-contrast inverted dark mode for line drawings',
    plate: '#232b3d',
    plateBorder: '#171c28',
    inkBg: '#171c28',
    inkFg: '#35d49c',
  },
]

export function PresetsAndMosaic() {
  return (
    <section
      id="presets"
      data-stage="presets"
      className="relative z-20 bg-paper dark:bg-[#0f131d] border-t border-border py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 space-y-24">
        {/* Directional Mosaic Showcase */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-4xl sm:text-6xl font-black uppercase leading-[0.92] tracking-tight">
                RAW PHOTO IN.
                <br />
                PRINT-READY OUT.
              </h2>
            </div>
            <p className="lg:col-span-5 text-base text-muted-foreground font-medium">
              Clean background whitening and crisp readability across every paper type.
            </p>
          </div>

          <div className="w-grid grid grid-cols-1 md:grid-cols-12 gap-4">
            {MOSAIC_ITEMS.map((item) => (
              <div
                key={item.title}
                data-from={item.from}
                className={`w-it ${item.colSpan} ${item.cardClass} relative rounded-xl border p-6 sm:p-8 min-h-[168px] flex flex-col justify-between overflow-hidden shadow-sm`}
              >
                <div
                  className="w-shape absolute -right-5 -top-5 h-16 w-16 rounded-bl-full opacity-85"
                  style={{ backgroundColor: item.accent }}
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold uppercase tracking-widest opacity-60">
                  {item.meta}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  {item.title}
                </h3>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Studio Preset Cards */}
        <div>
          <div className="mb-10">
            <h3 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight">
              ENHANCEMENT MODES
            </h3>
          </div>

          <ul data-print-grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RISO_PRESETS.map((preset) => (
              <li key={preset.name} className="space-y-4">
                <div
                  className="riso-plate relative aspect-[4/5] border-2 p-5 flex flex-col justify-between overflow-hidden quarter-cut-tr rounded-tl-xl rounded-bl-xl rounded-br-xl"
                  style={{
                    backgroundColor: preset.plate,
                    borderColor: preset.plateBorder,
                  }}
                >
                  <div
                    className="riso-sheet h-full w-full rounded-lg border border-black/15 p-5 flex flex-col justify-center shadow-sm"
                    style={{ backgroundColor: preset.inkBg, color: preset.inkFg }}
                  >
                    <div className="space-y-2.5">
                      <div className="h-2.5 w-3/4 bg-current rounded-sm" />
                      <div className="h-1.5 w-full bg-current opacity-50 rounded-sm" />
                      <div className="h-1.5 w-11/12 bg-current opacity-50 rounded-sm" />
                      <div className="h-1.5 w-2/3 bg-current opacity-30 rounded-sm" />
                      <div className="h-14 w-full rounded border border-current/25 mt-4" />
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-display text-xl font-black uppercase tracking-tight">
                    {preset.name}
                  </h4>
                  <p className="text-sm text-muted-foreground font-medium">{preset.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
