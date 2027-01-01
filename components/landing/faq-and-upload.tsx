'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { UploadDropzone } from '@/components/upload-dropzone'

const FAQS = [
  {
    q: 'Are my uploaded documents kept private?',
    a: 'Yes. Every uploaded file is isolated in a temporary session and deleted automatically after 2 hours.',
  },
  {
    q: 'Can I scan multiple pages into one PDF?',
    a: 'Yes. Upload up to 20 pages at once, adjust each page or apply one preset to all, then export a single PDF or ZIP.',
  },
  {
    q: 'Does cropping work on phones and tablets?',
    a: 'Yes. Dragging the four crop corners works smoothly with touch, stylus, or mouse, and you can restore the original image anytime.',
  },
]

export function FaqAndUpload() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const toggleFaq = (i: number) => {
    setOpenFaq((prev) => (prev === i ? null : i))
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }

  return (
    <div className="relative z-20">
      {/* EMBEDDED UPLOAD HUB */}
      <section
        id="upload-hub"
        data-stage="upload"
        className="bg-[#171c28] text-white border-t border-white/10 py-24 lg:py-28"
      >
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
            <div className="lg:col-span-7">
              <h2 className="font-display text-4xl sm:text-6xl font-black uppercase leading-[0.88] tracking-tight">
                DROP YOUR PAGES.
                <br />
                <span className="text-[var(--scan-emerald)]">OPEN STUDIO.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-base text-white/75 font-medium leading-relaxed">
              Upload a single page or up to 20 pages to start editing right away.
            </p>
          </div>

          <div className="rounded-2xl bg-paper dark:bg-[#161c2a] text-foreground border border-white/15 p-4 sm:p-8 shadow-2xl">
            <UploadDropzone />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="bg-paper dark:bg-[#0f131d] border-t border-border py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-4xl sm:text-5xl font-black uppercase leading-[0.92] tracking-tight">
              COMMON QUESTIONS
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y border-y border-border">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-lg sm:text-xl font-bold tracking-tight">
                      {item.q}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border">
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 pr-10 text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
