import { Suspense } from 'react'
import { EditPageClient } from './page-client'

export default function EditPage({ params }: { params: { id: string } }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center font-mono text-xs uppercase tracking-widest">
          Loading Precision Editor Studio...
        </div>
      }
    >
      <EditPageClient id={params.id} />
    </Suspense>
  )
}
