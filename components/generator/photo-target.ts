import { inputRoles } from "@/generation/catalog/media-inputs"
import type { MediaItem, ModelEntry } from "@/generation/catalog/types"

export interface PhotoTarget {
  /** "auto" files images as references; "start" fills the first frame. */
  role: "auto" | "start"
  max: number
  filled: MediaItem[]
}

/**
 * Where a photo tool's pictures go on this model: image references when the
 * model takes them (in the tool's own input mode), else the start frame.
 */
export function photoTarget(
  model: ModelEntry,
  media: MediaItem[],
  mode?: string
): PhotoTarget | null {
  const known = model.mediaModes?.some((item) => item.id === mode)
  const roles = inputRoles(model, known ? mode : undefined)
  if (roles.reference) {
    return {
      role: "auto",
      max: roles.reference,
      filled: media.filter(
        (item) => item.role === "reference" && item.kind === "image"
      ),
    }
  }
  if (roles.start)
    return {
      role: "start",
      max: 1,
      filled: media.filter((item) => item.role === "start"),
    }
  return null
}
