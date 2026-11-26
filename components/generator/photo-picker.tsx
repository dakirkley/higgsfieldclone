"use client"

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react"
import { Camera, Loader2, Plus, X } from "lucide-react"

import { AssetLibraryModal } from "@/components/studio/asset-library"
import { preparePhoto } from "@/lib/studio/prepare-photo"
import { cn } from "@/lib/utils"

import { photoTarget } from "./photo-target"
import type { Generator } from "./use-generator"

/**
 * The photo step of a listing tool, built for phones: one large tap target
 * that opens the device's own picker (camera or photo library), uploads, and
 * attaches. Earlier uploads stay one tap away through the asset library.
 */
export function PhotoPicker({
  generator,
  className,
  maxPhotos,
}: {
  generator: Generator
  className?: string
  /** Cap below the model's own limit (single-photo edits take one). */
  maxPhotos?: number
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<{ done: number; total: number }>()
  const [error, setError] = useState<string | null>(null)
  const { model, preset, media, library } = generator
  const photo = preset?.photo
  if (!model || !photo) return null
  const target = photoTarget(model, media, preset.mediaMode)
  if (!target) return null
  const max = Math.min(target.max, maxPhotos ?? target.max)
  const room = Math.max(0, max - target.filled.length)
  const uploading = progress !== undefined
  const pick = () => {
    if (!uploading) inputRef.current?.click()
  }

  const upload = async (files: File[]) => {
    const batch = files
      // Some browsers leave HEIC's type blank; preparePhoto converts it.
      .filter(
        (file) =>
          file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name)
      )
      .slice(0, room)
    if (!batch.length) {
      if (files.length) setError("Choose a JPG, PNG or HEIC photo.")
      return
    }
    setError(null)
    setProgress({ done: 0, total: batch.length })
    try {
      const uploaded = []
      for (const [index, file] of batch.entries()) {
        uploaded.push(await library.onUpload(await preparePhoto(file)))
        setProgress({ done: index + 1, total: batch.length })
      }
      generator.addMedia(target.role, uploaded)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.")
    } finally {
      setProgress(undefined)
    }
  }

  const fromLibrary = room ? (
    <AssetLibraryModal
      items={library.items}
      onUpload={library.onUpload}
      accept={["image"]}
      kindLimits={{ image: room }}
      maxSelections={room}
      excludeIds={media.map((item) => item.url)}
      onSelectMany={(selection) => {
        try {
          setError(null)
          generator.addMedia(target.role, selection)
        } catch (caught) {
          setError(
            caught instanceof Error ? caught.message : "Could not add photo."
          )
        }
      }}
      trigger={
        <button
          type="button"
          className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
        >
          Or pick from my uploads
        </button>
      }
    />
  ) : null

  const empty = target.filled.length === 0
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {empty ? (
        <button
          type="button"
          onClick={pick}
          disabled={uploading}
          className="flex min-h-[72px] w-full items-center gap-3 rounded-2xl border border-dashed border-white/25 bg-[#1b1d21]/95 px-4 py-3 text-left backdrop-blur transition-colors hover:border-white/40 hover:bg-[#23262b] disabled:opacity-70"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#14151a]">
            {uploading ? (
              <Loader2 className="size-5 animate-spin" aria-hidden />
            ) : (
              <Camera className="size-5" aria-hidden />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-foreground first-letter:uppercase">
              {progress
                ? `Uploading ${progress.total > 1 ? `${Math.min(progress.done + 1, progress.total)} of ${progress.total}` : "photo"}…`
                : `Add ${photo.label}`}
            </span>
            <span className="block text-xs text-muted-foreground">
              Take a photo or choose from your camera roll
            </span>
          </span>
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {target.filled.map((item, index) => (
            <div
              key={item.id}
              className="relative aspect-square overflow-hidden rounded-xl bg-surface"
            >
              <img
                src={item.url}
                alt={`Photo ${index + 1}`}
                className="size-full object-cover"
              />
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => generator.removeMedia(item.id)}
                className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-black/70 text-white"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          {room ? (
            <button
              type="button"
              onClick={pick}
              disabled={uploading}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/25 text-xs text-muted-foreground transition-colors hover:border-white/40 hover:text-foreground disabled:opacity-70"
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin" aria-hidden />
              ) : (
                <Plus className="size-5" aria-hidden />
              )}
              {uploading ? "Uploading…" : "Add photo"}
            </button>
          ) : null}
        </div>
      )}
      {error ? (
        <p role="alert" className="text-xs text-[#ff8fb3]">
          {error}
        </p>
      ) : null}
      {fromLibrary ? (
        <div className="flex justify-center">{fromLibrary}</div>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={room > 1}
        className="hidden"
        aria-hidden
        tabIndex={-1}
        onChange={(event) => {
          void upload(Array.from(event.target.files ?? []))
          event.target.value = ""
        }}
      />
    </div>
  )
}
