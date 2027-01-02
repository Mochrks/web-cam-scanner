'use client'

import { useEffect, useState } from 'react'
import { getDocumentBlob, type DocumentBlobKind } from './client-studio-db'

/**
 * Resolves a stored document blob into a safe Object URL with automatic memory cleanup.
 */
export function useDocumentUrl(
  id: string | null | undefined,
  kind: DocumentBlobKind,
  version = 0
): { url: string | null; loading: boolean; missing: boolean } {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!id) {
      setUrl(null)
      setLoading(false)
      setMissing(false)
      return
    }

    let cancelled = false
    let createdUrl: string | null = null
    setLoading(true)
    setMissing(false)

    getDocumentBlob(id, kind)
      .then((blob) => {
        if (cancelled) return
        if (!blob) {
          setUrl(null)
          setMissing(true)
          setLoading(false)
          return
        }
        createdUrl = URL.createObjectURL(blob)
        setUrl(createdUrl)
        setMissing(false)
        setLoading(false)
      })
      .catch(() => {
        if (cancelled) return
        setUrl(null)
        setMissing(true)
        setLoading(false)
      })

    return () => {
      cancelled = true
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [id, kind, version])

  return { url, loading, missing }
}
