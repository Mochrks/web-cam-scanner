"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

import { useState } from "react"
import JSZip from "jszip"

export function DownloadButton({ id, ids }: { id?: string, ids?: string[] }) {
  const [zipping, setZipping] = useState(false)

  const handleDownload = () => {
    const list = ids || (id ? [id] : [])
    list.forEach((fileId, index) => {
      setTimeout(() => {
        const link = document.createElement("a")
        link.href = `/uploads/processed_${fileId}.png`
        link.download = `processed_scan_${fileId}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }, index * 200)
    })
  }

  const handleDownloadZip = async () => {
    const list = ids || (id ? [id] : [])
    if (list.length === 0) return

    setZipping(true)
    const zip = new JSZip()
    const folder = zip.folder("scans")

    try {
      const promises = list.map(async (fileId, index) => {
        const response = await fetch(`/uploads/processed_${fileId}.png`)
        const blob = await response.blob()
        folder?.file(`scan_${index + 1}.png`, blob)
      })

      await Promise.all(promises)
      const content = await zip.generateAsync({ type: "blob" })

      const link = document.createElement("a")
      link.href = URL.createObjectURL(content)
      link.download = `camscanner_batch_${Date.now()}.zip`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Error creating ZIP:", error)
    } finally {
      setZipping(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <Button
        onClick={handleDownload}
        disabled={zipping}
        className="w-full h-14 rounded-2xl gap-3 text-lg font-bold btn-premium shadow-lg shadow-primary/20 bg-primary text-primary-foreground"
      >
        <Download className="h-5 w-5" />
        {ids && ids.length > 1 ? `Download All (${ids.length} Files)` : "Download Scan"}
      </Button>

      {ids && ids.length > 1 && (
        <Button
          variant="outline"
          onClick={handleDownloadZip}
          disabled={zipping}
          className="w-full h-14 rounded-2xl gap-3 text-lg font-bold border-2 border-primary/20 hover:bg-primary/5 transition-all"
        >
          {zipping ? (
            <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          ) : (
            <Download className="h-5 w-5 text-primary" />
          )}
          {zipping ? "Creating ZIP..." : "Download as ZIP (Fast)"}
        </Button>
      )}
    </div>
  )
}

