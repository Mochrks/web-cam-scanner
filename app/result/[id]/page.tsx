"use client"

import NextImage from 'next/image'
import { DownloadButton } from '@/components/download-button'
import { useSearchParams } from 'next/navigation'
import { Sparkles, CheckCircle2, FileText, Share2, ArrowLeft, Layers } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function ResultPage({ params }: { params: { id: string } }) {
  const { id } = params
  const searchParams = useSearchParams()
  const idsString = searchParams.get('ids')
  const ids = idsString ? idsString.split(',') : [id]

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-50/50 dark:bg-zinc-950/50 py-12 md:py-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-16 animate-in fade-in zoom-in duration-700">
          <div className="inline-flex p-4 rounded-3xl bg-primary/10 text-primary mb-6 shadow-xl shadow-primary/5">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 text-foreground">
            {ids.length > 1 ? 'Documents are Ready!' : 'Document is Ready!'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
            We&apos;ve processed {ids.length === 1 ? 'your scan' : `all ${ids.length} scans`} with professional-grade enhancement.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">
          <div className="xl:col-span-8 space-y-8 animate-in slide-in-from-bottom-8 duration-700 delay-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ids.map((fileId, index) => (
                <div key={fileId} className="glass-card rounded-[2.5rem] p-4 shadow-xl group hover:shadow-2xl transition-all duration-500">
                  <div className="relative rounded-[2rem] overflow-hidden bg-zinc-100 dark:bg-zinc-900 aspect-[3/4] flex items-center justify-center">
                    <NextImage
                      src={`/uploads/processed_${fileId}.png`}
                      alt={`Processed Scan ${index + 1}`}
                      fill
                      className="object-contain transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full glass text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20">
                      Page {index + 1}
                    </div>
                  </div>
                  <div className="mt-4 px-2 flex justify-between items-center">
                    <span className="text-xs font-mono text-muted-foreground">{fileId.substring(0, 8)}...</span>
                    <Link href={`/uploads/processed_${fileId}.png`} target="_blank">
                      <Button variant="ghost" size="sm" className="h-8 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        View Full
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-4 space-y-6 animate-in slide-in-from-right-8 duration-700 delay-300 xl:sticky xl:top-24">
            <div className="glass-card rounded-[2.5rem] p-8 space-y-8 shadow-2xl border-primary/10">
              <div className="space-y-4">
                <h3 className="text-2xl font-black flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-primary" />
                  Studio Export
                </h3>
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                    Optimized for 300 DPI printing.
                    {ids.length > 1 ? ` High-definition PNG batch export.` : ` Professional PNG format.`}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <DownloadButton ids={ids} />
                <Button variant="outline" className="w-full h-14 rounded-2xl gap-3 text-lg font-bold border-2 hover:bg-zinc-50 transition-all active:scale-95">
                  <Share2 className="w-5 h-5" />
                  Share Batch
                </Button>
              </div>

              <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-primary/5">
                    <Layers className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Session Size</p>
                    <p className="text-sm font-bold">{ids.length} Documents</p>
                  </div>
                </div>
              </div>
            </div>

            <Link href="/" className="block">
              <Button variant="ghost" className="w-full h-16 rounded-3xl gap-3 text-muted-foreground hover:text-primary transition-all font-bold hover:bg-primary/5 active:scale-95">
                <ArrowLeft className="w-5 h-5" />
                Start New Session
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}