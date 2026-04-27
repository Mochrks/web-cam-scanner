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

          </div>
        </div>
      </div>
    </footer>
  )
}

