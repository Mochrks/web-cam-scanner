import { UploadDropzone } from "@/components/upload-dropzone"
import { CheckCircle2, Zap, Shield, Image as ImageIcon, FileText, Smartphone } from "lucide-react"

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-primary to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
      </div>

      <div className="container mx-auto px-4 py-20 lg:py-32">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
            <Zap className="w-4 h-4 fill-primary" />
            <span>New: Advanced Perspective Correction</span>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-8 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
            Transform Your Documents <br />
            <span className="text-primary">Into Digital Gold</span>
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Experience the next generation of web-based scanning. High-fidelity document enhancement,
            intelligent cropping, and crystal-clear results all in your browser.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-2 rounded-[2rem]">
            <UploadDropzone />
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Feature
            icon={<Zap className="w-6 h-6 text-primary" />}
            title="Lightning Fast"
            description="Process your documents in seconds with our optimized edge-processing engine."
          />
          <Feature
            icon={<Shield className="w-6 h-6 text-primary" />}
            title="Privacy First"
            description="Your files are processed securely. We prioritize your data safety above all else."
          />
          <Feature
            icon={<CheckCircle2 className="w-6 h-6 text-primary" />}
            title="Crystal Clear"
            description="Our advanced filters ensure your scans are sharp, readable, and professional."
          />
        </div>
      </div>

      {/* Another Background Ornament */}
      <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
        <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-primary opacity-20 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
      </div>
    </div>
  )
}

function Feature({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-8 rounded-[2.5rem] border bg-white dark:bg-zinc-900 shadow-sm transition-all duration-500">
      <div className="mb-6 text-primary">
        <div className="h-12 w-12 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <h3 className="text-2xl font-bold mb-4 tracking-tight">{title}</h3>
      <p className="text-muted-foreground leading-relaxed font-medium">{description}</p>
    </div>
  )
}


