/* eslint-disable @next/next/no-img-element */
"use client"

import { useState } from "react"
import { ChevronsLeftRight } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * BeforeAfter — drag (or arrow-key) a divider across a result to compare it
 * with its input. The "after" image sets the size; "before" is cropped to it.
 */
export function BeforeAfter({
  before,
  after,
  alt,
  className,
  imageClassName,
}: {
  before: string
  after: string
  alt: string
  className?: string
  /** Sizing for the "after" image, which sets the component's box. */
  imageClassName?: string
}) {
  const [position, setPosition] = useState(50)
  return (
    <div className={cn("relative overflow-hidden select-none", className)}>
      <img
        src={after}
        alt={alt}
        draggable={false}
        className={cn("block", imageClassName)}
      />
      <img
        src={before}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
        Before
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
        After
      </span>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#131517] shadow-lg">
          <ChevronsLeftRight className="size-4" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Compare before and after"
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
    </div>
  )
}
