"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Upload, File, Image as ImageIcon, Zap } from 'lucide-react'
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export function UploadDropzone() {
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const router = useRouter()

  const onDrop = (acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles])
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: true
  })

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    const uploadedIds: string[] = []

    // Total progress across all files
    let totalProgress = 0
    const progressPerFile = 100 / files.length

    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const { id } = await response.json()
          uploadedIds.push(id)
          totalProgress += progressPerFile
          setUploadProgress(Math.round(totalProgress))
        }
      }

      if (uploadedIds.length > 0) {
        setUploadProgress(100)
        setTimeout(() => {
          // Redirect to edit page with multiple IDs
          router.push(`/edit/${uploadedIds[0]}?ids=${uploadedIds.join(',')}`)
        }, 500)
      }
    } catch (error) {
      console.error('Error uploading files:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`relative group border-2 border-dashed rounded-[2.5rem] p-12 text-center cursor-pointer transition-all duration-500 ${isDragActive
          ? "border-primary bg-primary/5 scale-[0.98]"
          : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 hover:border-primary/50 shadow-inner"
          }`}
      >
        <input {...getInputProps()} />

        {files.length > 0 ? (
          <div className="space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="flex flex-wrap justify-center gap-4 max-h-[300px] overflow-y-auto p-2 custom-scrollbar">
              {files.map((file, index) => (
                <div key={index} className="relative group/file animate-in fade-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="h-24 w-20 bg-white dark:bg-zinc-800 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-700 flex flex-col items-center justify-center p-2">
                    <ImageIcon className="h-8 w-8 text-primary/60 mb-1" />
                    <p className="text-[10px] font-bold truncate w-full text-center">{file.name}</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                    className="absolute -top-2 -right-2 h-6 w-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-opacity shadow-lg"
                  >
                    ×
                  </button>
                </div>
              ))}
              <div className="h-24 w-20 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl flex items-center justify-center hover:border-primary transition-colors">
                <Upload className="h-6 w-6 text-zinc-400" />
              </div>
            </div>

            <div className="pt-4">
              <p className="font-extrabold text-2xl tracking-tight">{files.length} {files.length === 1 ? 'Document' : 'Documents'} Selected</p>
              <p className="text-sm text-muted-foreground font-medium">Ready to enhance your scans</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-8">
            <div className="mx-auto h-24 w-24 bg-zinc-100 dark:bg-zinc-800 rounded-[2rem] flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/10 transition-all duration-500 shadow-xl shadow-zinc-200/50 dark:shadow-none">
              <Upload className="h-10 w-10 text-zinc-400 group-hover:text-primary transition-colors" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-extrabold tracking-tight">Drop your documents</h3>
              <p className="text-muted-foreground text-base max-w-[280px] mx-auto leading-relaxed">
                Drag & drop multiple images here, or click to browse
              </p>
            </div>
            <div className="flex items-center justify-center gap-4 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 w-10 rounded-xl border-2 border-background bg-white dark:bg-zinc-800 flex items-center justify-center shadow-lg group-hover:translate-y-[-4px] transition-transform duration-300" style={{ transitionDelay: `${i * 50}ms` }}>
                    <ImageIcon className="h-4 w-4 text-primary" />
                  </div>
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full">JPG, PNG, WEBP</span>
            </div>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="mt-10 space-y-6 animate-in slide-in-from-top-8 duration-700">
          {uploading ? (
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <p className="text-sm font-bold uppercase tracking-widest text-primary animate-pulse">Uploading documents...</p>
                <p className="text-2xl font-black text-primary">{uploadProgress}%</p>
              </div>
              <div className="h-4 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden shadow-inner p-1">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={(e) => { e.stopPropagation(); setFiles([]); }}
                className="flex-1 h-16 rounded-3xl text-lg font-bold border-2 hover:bg-zinc-50 transition-colors"
              >
                Reset
              </Button>
              <Button
                onClick={handleUpload}
                className="flex-[2] h-16 rounded-3xl text-xl font-black gap-3 btn-premium shadow-xl shadow-primary/20 bg-primary text-primary-foreground"
              >
                <Zap className="w-6 h-6 fill-primary-foreground" />
                Scan {files.length} {files.length === 1 ? 'Page' : 'Pages'} Now
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}