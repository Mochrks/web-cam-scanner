"use client"

import { useState } from "react"
import { PreviewImage } from "@/components/priview-image"
import { EditControls } from "@/components/edit-controls"
import { CropTool } from "@/components/crop-tool"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Crop, Sliders, Zap } from "lucide-react"

import { useSearchParams } from "next/navigation"

export function EditPageClient({ id }: { id: string }) {
    const searchParams = useSearchParams()
    const idsString = searchParams.get('ids')
    const ids = idsString ? idsString.split(',') : [id]

    const [currentId, setCurrentId] = useState(id)
    const [activeTab, setActiveTab] = useState("adjust")
    const [brightness, setBrightness] = useState(0)
    const [contrast, setContrast] = useState(0)
    const [saturation, setSaturation] = useState(0)
    const [sharpness, setSharpness] = useState(0)
    const [hueRotate, setHueRotate] = useState(0)
    const [sepia, setSepia] = useState(0)
    const [invert, setInvert] = useState(false)
    const [isColor, setIsColor] = useState(false)
    const [key, setKey] = useState(0)

    const handleCropComplete = () => {
        setKey((prev) => prev + 1)
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-zinc-50/50 dark:bg-zinc-950/50 py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
                    <div className="animate-in fade-in slide-in-from-left-4 duration-700">
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Editor Studio</h1>
                        <p className="text-muted-foreground italic font-medium">Enhance and refine your documents</p>
                    </div>
                    {ids.length > 1 && (
                        <div className="flex items-center gap-2 p-2 bg-white dark:bg-zinc-900 rounded-[1.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in slide-in-from-right-4 duration-700">
                            {ids.map((fileId, index) => (
                                <button
                                    key={fileId}
                                    onClick={() => setCurrentId(fileId)}
                                    className={`h-10 px-4 rounded-xl text-xs font-bold transition-all ${currentId === fileId
                                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-muted-foreground"
                                        }`}
                                >
                                    Page {index + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start text-black dark:text-gray-400">
                    <div className="xl:col-span-8 space-y-8">
                        {activeTab === "adjust" ? (
                            <div className="space-y-12 animate-in fade-in zoom-in duration-500">
                                {ids.map((fileId, index) => (
                                    <div key={fileId} className="glass-card rounded-[2.5rem] p-4 overflow-hidden shadow-2xl relative group">
                                        <div className="absolute top-8 left-8 z-10 px-4 py-2 rounded-xl glass text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20 shadow-lg">
                                            Page {index + 1}
                                        </div>
                                        <div className="relative aspect-auto min-h-[500px] flex items-center justify-center bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] overflow-hidden">
                                            <PreviewImage
                                                key={`${fileId}-${key}`}
                                                src={`/uploads/${fileId}.png`}
                                                alt={`Scanned Image ${index + 1}`}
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
                                ))}
                            </div>
                        ) : (
                            <div className="glass-card rounded-[2.5rem] p-4 overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-500">
                                <div className="relative aspect-auto min-h-[500px] flex items-center justify-center bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] overflow-hidden">
                                    <PreviewImage
                                        key={`${currentId}-${key}`}
                                        src={`/uploads/${currentId}.png`}
                                        alt="Scanned Image"
                                        width={1200}
                                        height={1600}
                                        className="max-h-[80vh] w-auto object-contain transition-all duration-500 ease-out"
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
                        )}
                    </div>

                    <div className="xl:col-span-4 sticky top-24">
                        <div className="glass-card rounded-[2.5rem] p-8 space-y-8 max-h-[85vh] overflow-y-auto custom-scrollbar shadow-2xl">
                            <Tabs defaultValue="adjust" onValueChange={setActiveTab} className="w-full">
                                <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl mb-8">
                                    <TabsTrigger value="crop" className="rounded-xl gap-2 font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:shadow-sm">
                                        <Crop className="w-5 h-5" />
                                        Geometry
                                    </TabsTrigger>
                                    <TabsTrigger value="adjust" className="rounded-xl gap-2 font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:shadow-sm">
                                        <Sliders className="w-5 h-5" />
                                        Enhance
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="crop" className="mt-0 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div className="space-y-6">
                                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                                            <p className="text-sm text-primary font-medium flex gap-2">
                                                <Zap className="w-4 h-4" />
                                                Define boundaries for {currentId.substring(0, 8)}...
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

