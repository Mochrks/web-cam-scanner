import { Suspense } from 'react'
import { ResultClient } from './result-client'

export default function ResultPage({ params }: { params: { id: string } }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center font-mono text-xs uppercase tracking-widest">
          Loading Studio Export Hub...
        </div>
      }
    >
      <ResultClient id={params.id} />
    </Suspense>
  )
}
