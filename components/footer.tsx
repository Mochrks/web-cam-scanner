import Link from "next/link"
import { ScanIcon } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="p-2 bg-primary/10 rounded-xl group-hover:bg-primary group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <ScanIcon className="h-5 w-5 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <span className="font-bold text-lg tracking-tight group-hover:text-primary transition-colors">CamScanner</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs text-center md:text-left">
              Professional document scanning and enhancement right in your browser. Fast, secure, and 100% private.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-3">
            <p className="text-sm text-muted-foreground font-medium">
              &copy; {new Date().getFullYear()} CamScanner Studio. Created by <a
                href="https://github.com/mochrks"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-black hover:underline transition-all"
              >
                @mochrks
              </a>
            </p>
            <div className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-primary/30" />
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">Premium Digital Assets</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

