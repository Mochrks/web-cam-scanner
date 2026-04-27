"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Upload, File, Image as ImageIcon, Zap, X, Loader2 } from 'lucide-react'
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

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const { id } = await response.json()
          uploadedIds.push(id)
          // Smooth progress update
          setUploadProgress(Math.round(((i + 1) / files.length) * 100))
        }
      }

      if (uploadedIds.length > 0) {
        setTimeout(() => {
          router.push(`/edit/${uploadedIds[0]}?ids=${uploadedIds.join(',')}`)
        }, 800)
      }
    } catch (error) {
      console.error('Error uploading files:', error)
    } finally {
      // Don't set uploading to false immediately to keep the 100% state visible
    }
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`relative group border-2 border-dashed rounded-[2.5rem] p-12 text-center cursor-pointer transition-all duration-700 ${isDragActive
          ? "border-primary bg-primary/5 scale-[0.99] ring-4 ring-primary/10"
          : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 hover:border-primary/40 shadow-inner"
          }`}
      >
        <input {...getInputProps()} />

        {files.length > 0 ? (
          <div className="space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="flex flex-wrap justify-center gap-6 max-h-[400px] overflow-y-auto p-4 custom-scrollbar">
              {files.map((file, index) => (
                <div key={index} className="relative group/file animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ animationDelay: `${index * 40}ms` }}>
                  <div className="h-32 w-28 bg-white dark:bg-zinc-800 rounded-3xl shadow-xl border border-zinc-200 dark:border-zinc-700 flex flex-col items-center justify-center p-3 transition-transform group-hover/file:scale-105 group-hover/file:rotate-2">
                    <div className="p-3 rounded-2xl bg-primary/10 text-primary mb-2">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                    <p className="text-[10px] font-black truncate w-full text-center uppercase tracking-tighter opacity-60">{file.name}</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                    className="absolute -top-2 -right-2 h-8 w-8 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-all shadow-xl hover:scale-110 active:scale-90 z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="h-32 w-28 border-3 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl flex items-center justify-center hover:border-primary/50 hover:bg-primary/5 transition-all group">
                <Upload className="h-8 w-8 text-zinc-400 group-hover:text-primary transition-colors" />
              </div>
            </div>

            <div className="pt-4">
              <h3 className="text-3xl font-black tracking-tight mb-1">{files.length} {files.length === 1 ? 'Document' : 'Documents'}</h3>
              <p className="text-sm text-muted-foreground font-bold uppercase tracking-[0.2em] opacity-60">Ready for enhancement</p>
            </div>
          </div>
        ) : (
          <div className="space-y-8 py-12">
            <div className="mx-auto h-32 w-32 bg-white dark:bg-zinc-800 rounded-[2.5rem] flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 shadow-2xl shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-700">
              <Upload className="h-12 w-12 text-zinc-300 group-hover:text-primary transition-colors duration-500" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black tracking-tight">Drop your documents</h3>
              <p className="text-muted-foreground text-lg max-w-[320px] mx-auto leading-relaxed font-medium">
                Drag & drop multiple images here, or click to browse
              </p>
            </div>
            <div className="flex items-center justify-center gap-6 pt-6">
              <div className="flex -space-x-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 w-12 rounded-2xl border-2 border-background bg-white dark:bg-zinc-800 flex items-center justify-center shadow-2xl group-hover:translate-y-[-8px] transition-transform duration-500" style={{ transitionDelay: `${i * 80}ms` }}>
                    <ImageIcon className="h-5 w-5 text-primary" />
                  </div>
                ))}
              </div>
              <div className="h-px w-8 bg-zinc-200 dark:bg-zinc-800" />
              <span className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] bg-zinc-100 dark:bg-zinc-800 px-4 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700">JPG, PNG, WEBP</span>
            </div>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="mt-12 space-y-8 animate-in slide-in-from-top-12 duration-700">
          {uploading ? (
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  <p className="text-sm font-black uppercase tracking-widest text-primary">Encrypting & Uploading...</p>
                </div>
                <p className="text-4xl font-black text-primary italic">{uploadProgress}%</p>
              </div>
              <div className="h-5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden shadow-inner p-1.5 border border-zinc-200 dark:border-zinc-700">
                <div
                  className="h-full bg-gradient-to-r from-primary/80 to-primary rounded-full transition-all duration-700 ease-out shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={(e) => { e.stopPropagation(); setFiles([]); }}
                className="flex-1 h-16 rounded-[1.5rem] text-lg font-black border-2 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Reset
              </Button>
              <Button
                onClick={handleUpload}
                className="flex-[2] h-16 rounded-[1.5rem] text-xl font-black gap-3 btn-premium shadow-2xl shadow-primary/20 bg-primary text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Zap className="w-6 h-6 fill-current" />
                Scan {files.length} {files.length === 1 ? 'Page' : 'Pages'} Now
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
