"use client"

import { useState, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { ImagePlus, X, Loader2, ZoomIn } from "lucide-react"
import Image from "next/image"
import { toast } from "sonner"
import Cropper from "react-easy-crop"
import type { Area } from "react-easy-crop"

interface ImageUploadProps {
  value: string | null
  onChange: (url: string | null) => void
  folder: string // e.g. "products" or "logos"
  /** Width x Height for display */
  size?: "sm" | "md" | "lg"
  /** Aspect ratio for cropping (default: 1 = square) */
  aspect?: number
}

const sizeMap = {
  sm: { w: 64, h: 64, cls: "w-16 h-16" },
  md: { w: 128, h: 128, cls: "w-32 h-32" },
  lg: { w: 160, h: 160, cls: "w-40 h-40" },
}

// ---- Crop helper: canvas → blob ----
async function getCroppedBlob(
  imageSrc: string,
  cropArea: Area
): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")!

  canvas.width = cropArea.width
  canvas.height = cropArea.height

  ctx.drawImage(
    image,
    cropArea.x,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    cropArea.width,
    cropArea.height
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas is empty"))),
      "image/jpeg",
      0.9
    )
  })
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

export function ImageUpload({
  value,
  onChange,
  folder,
  size = "md",
  aspect = 1,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()
  const { w, h, cls } = sizeMap[size]

  // Crop state
  const [cropSrc, setCropSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedArea, setCroppedArea] = useState<Area | null>(null)

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedArea(croppedPixels)
  }, [])

  // Step 1: user picks a file → open crop dialog
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("กรุณาเลือกไฟล์รูปภาพ")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("รูปภาพต้องมีขนาดไม่เกิน 5MB")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setCropSrc(reader.result as string)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
    }
    reader.readAsDataURL(file)

    if (inputRef.current) inputRef.current.value = ""
  }

  // Step 2: crop confirmed → upload cropped blob
  const handleCropConfirm = async () => {
    if (!cropSrc || !croppedArea) return

    setUploading(true)
    try {
      const blob = await getCroppedBlob(cropSrc, croppedArea)
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`

      const { error } = await supabase.storage
        .from("images")
        .upload(fileName, blob, {
          upsert: true,
          contentType: "image/jpeg",
        })

      if (error) throw error

      const { data: urlData } = supabase.storage
        .from("images")
        .getPublicUrl(fileName)

      onChange(urlData.publicUrl)
      toast.success("อัปโหลดรูปสำเร็จ")
    } catch {
      toast.error("อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่")
    } finally {
      setUploading(false)
      setCropSrc(null)
    }
  }

  const handleRemove = () => {
    onChange(null)
  }

  return (
    <>
      <div className="flex flex-col items-start gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
          disabled={uploading}
        />

        {value ? (
          <div className={`relative ${cls} rounded-xl overflow-hidden border bg-muted`}>
            <Image
              src={value}
              alt="Preview"
              width={w}
              height={h}
              className="w-full h-full object-cover"
              sizes={`${w}px`}
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={`${cls} rounded-xl border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 bg-muted/30 flex flex-col items-center justify-center gap-1.5 transition-colors text-muted-foreground hover:text-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ImagePlus className="w-5 h-5" />
                <span className="text-[10px] font-medium">เพิ่มรูป</span>
              </>
            )}
          </button>
        )}

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                กำลังอัปโหลด...
              </>
            ) : (
              "เปลี่ยนรูป"
            )}
          </Button>
        )}
      </div>

      {/* Crop Dialog */}
      <Dialog open={!!cropSrc} onOpenChange={(open) => !open && setCropSrc(null)}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>ครอปรูปภาพ</DialogTitle>
          </DialogHeader>

          <div className="relative w-full h-72 bg-black">
            {cropSrc && (
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            )}
          </div>

          <div className="px-6 pb-2">
            <div className="flex items-center gap-3">
              <ZoomIn className="w-4 h-4 text-muted-foreground shrink-0" />
              <Slider
                min={1}
                max={3}
                step={0.05}
                value={[zoom]}
                onValueChange={(val) => setZoom(val[0])}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-10 text-right">
                {zoom.toFixed(1)}x
              </span>
            </div>
          </div>

          <DialogFooter className="px-6 pb-6">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => setCropSrc(null)}
              disabled={uploading}
            >
              ยกเลิก
            </Button>
            <Button
              className="rounded-xl"
              onClick={handleCropConfirm}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  กำลังอัปโหลด...
                </>
              ) : (
                "ยืนยัน"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
