"use client"

import { useState } from "react"
import { PreviewImage } from "@/components/priview-image"
import { EditControls } from "@/components/edit-controls"
import { CropTool } from "@/components/crop-tool"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Crop, Sliders, Zap, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

import { useSearchParams, useRouter } from "next/navigation"

export function EditPageClient({ id }: { id: string }) {
    const searchParams = useSearchParams()
    const router = useRouter()
    const idsString = searchParams.get('ids')
    const ids = idsString ? idsString.split(',') : [id]

    const [currentId, setCurrentId] = useState(id)
    const [activeTab, setActiveTab] = useState("adjust")

    // Filter states - Optimized for Scanner Effect by default
    const [brightness, setBrightness] = useState(10)
    const [contrast, setContrast] = useState(30)
    const [saturation, setSaturation] = useState(0)
    const [sharpness, setSharpness] = useState(20)
    const [hueRotate, setHueRotate] = useState(0)
    const [sepia, setSepia] = useState(0)
    const [invert, setInvert] = useState(false)
    const [isColor, setIsColor] = useState(false)
    const [key, setKey] = useState(0)

    const resetFilters = () => {
        setBrightness(10)
        setContrast(30)
        setSaturation(0)
        setSharpness(20)
        setHueRotate(0)
        setSepia(0)
        setInvert(false)
        setIsColor(false)
    }

    const handleCropComplete = () => {
        setKey((prev) => prev + 1)
    }

    const nextImage = () => {
        const currentIndex = ids.indexOf(currentId)
        if (currentIndex < ids.length - 1) {
            setCurrentId(ids[currentIndex + 1])
        }
    }

    const prevImage = () => {
        const currentIndex = ids.indexOf(currentId)
        if (currentIndex > 0) {
            setCurrentId(ids[currentIndex - 1])
        }
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-zinc-50/50 dark:bg-zinc-950/50 py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-6">
                    <div className="animate-in fade-in slide-in-from-left-4 duration-700">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push('/')}
                            className="mb-4 gap-2 text-primary"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Back to Upload
                        </Button>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Editor Studio</h1>
                        <p className="text-muted-foreground italic font-medium">Enhance and refine your documents</p>
                    </div>

                    {ids.length > 1 && (
                        <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-700">
                            <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-zinc-900 rounded-[1.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl">
                                <Button variant="ghost" size="icon" onClick={prevImage} disabled={ids.indexOf(currentId) === 0} className="rounded-xl">
                                    <ChevronLeft className="w-5 h-5" />
                                </Button>
                                <div className="px-4 text-sm font-bold">
                                    {ids.indexOf(currentId) + 1} / {ids.length}
                                </div>
                                <Button variant="ghost" size="icon" onClick={nextImage} disabled={ids.indexOf(currentId) === ids.length - 1} className="rounded-xl">
                                    <ChevronRight className="w-5 h-5" />
                                </Button>
                            </div>
                            <div className="flex items-center gap-2 max-w-full overflow-x-auto pb-2 px-2 no-scrollbar">
                                {ids.map((fileId, index) => (
                                    <button
                                        key={fileId}
                                        onClick={() => setCurrentId(fileId)}
                                        className={`flex-shrink-0 h-10 px-4 rounded-xl text-xs font-bold transition-all ${currentId === fileId
                                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                            : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-muted-foreground"
                                            }`}
                                    >
                                        P{index + 1}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                    <div className="xl:col-span-8 space-y-8">
                        <div className="glass-card rounded-[2.5rem] p-4 overflow-hidden shadow-2xl relative group bg-zinc-100 dark:bg-zinc-900/50">
                            <div className="absolute top-8 left-8 z-10 flex gap-2">
                                <div className="px-4 py-2 rounded-xl glass text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20 shadow-lg">
                                    Page {ids.indexOf(currentId) + 1}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={resetFilters}
                                    className="h-8 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur border-zinc-200 dark:border-zinc-700 gap-1.5 text-[10px] font-bold uppercase tracking-widest"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    Reset
                                </Button>
                            </div>

                            <div className="relative aspect-auto min-h-[500px] md:min-h-[700px] flex items-center justify-center rounded-[2rem] overflow-hidden">
                                <PreviewImage
                                    key={`${currentId}-${key}`}
                                    src={`/uploads/${currentId}.png?t=${key}`}
                                    alt={`Scanned Image ${ids.indexOf(currentId) + 1}`}
                                    width={1200}
                                    height={1600}
                                    className="max-h-[85vh] w-auto object-contain transition-all duration-700 ease-out group-hover:scale-[1.02]"
                                    brightness={brightness}
                                    contrast={contrast}
                                    saturation={saturation}
                                    hueRotate={hueRotate}
                                    sepia={sepia}
                                    invert={invert}
                                    isColor={isColor}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="xl:col-span-4 sticky top-24">
                        <div className="glass-card rounded-[2.5rem] p-8 space-y-8 max-h-[85vh] overflow-y-auto custom-scrollbar shadow-2xl border border-white/20 dark:border-zinc-800">
                            <Tabs defaultValue="adjust" value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl mb-8">
                                    <TabsTrigger value="crop" className="rounded-xl gap-2 font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:shadow-sm transition-all duration-300">
                                        <Crop className="w-5 h-5" />
                                        Geometry
                                    </TabsTrigger>
                                    <TabsTrigger value="adjust" className="rounded-xl gap-2 font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:shadow-sm transition-all duration-300">
                                        <Sliders className="w-5 h-5" />
                                        Enhance
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="crop" className="mt-0 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div className="space-y-6">
                                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                                            <p className="text-sm text-primary font-medium flex gap-2">
                                                <Zap className="w-4 h-4" />
                                                Define boundaries for crystal clear results
                                            </p>
                                        </div>
                                        <CropTool id={currentId} onCropComplete={handleCropComplete} />
                                    </div>
                                </TabsContent>

                                <TabsContent value="adjust" className="mt-0 animate-in fade-in slide-in-from-left-4 duration-300">
                                    <EditControls
                                        id={currentId}
                                        ids={ids}
                                        brightness={brightness}
                                        setBrightness={setBrightness}
                                        contrast={contrast}
                                        setContrast={setContrast}
                                        saturation={saturation}
                                        setSaturation={setSaturation}
                                        sharpness={sharpness}
                                        setSharpness={setSharpness}
                                        hueRotate={hueRotate}
                                        setHueRotate={setHueRotate}
                                        sepia={sepia}
                                        setSepia={setSepia}
                                        invert={invert}
                                        setInvert={setInvert}
                                        isColor={isColor}
                                        setIsColor={setIsColor}
                                    />
                                </TabsContent>
                            </Tabs>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

