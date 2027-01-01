import './globals.css'
import 'lenis/dist/lenis.css'
import type { Metadata } from 'next'
import { Gabarito, Instrument_Sans, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'

const gabarito = Gabarito({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-display',
})

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'NextGen CamScanner Studio — Optical Document Scanner',
  description:
    'Precision web document scanner with 3D optical showcase, batch upload, touch crop & rotate, real-time enhancement presets, and PDF/ZIP/PNG/JPG export.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${gabarito.variable} ${instrumentSans.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="flex flex-col min-h-screen font-sans bg-background text-foreground selection:bg-[var(--scan-emerald)] selection:text-[var(--ink)]">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
