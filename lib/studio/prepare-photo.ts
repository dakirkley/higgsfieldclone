/**
 * Phone photos, made upload-ready in the browser: formats the platform
 * doesn't take (HEIC from iPhones) become JPEG, and large camera shots are
 * scaled to LONG_EDGE so they upload quickly on cellular. The tools output
 * 2K, so nothing visible is lost. Anything the browser can't decode is
 * returned as is and the server's own type check reports it.
 */
const PASS_THROUGH = new Set(["image/jpeg", "image/png", "image/webp"])
const LONG_EDGE = 3072
const SMALL_ENOUGH = 4 * 1024 * 1024

export async function preparePhoto(file: File): Promise<File> {
  if (file.type === "image/gif") return file
  const convertible = PASS_THROUGH.has(file.type)
  if (convertible && file.size <= SMALL_ENOUGH) return file
  if (typeof createImageBitmap !== "function") return file
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    return file
  }
  try {
    const scale = Math.min(1, LONG_EDGE / Math.max(bitmap.width, bitmap.height))
    if (convertible && scale === 1 && file.size <= SMALL_ENOUGH * 4) return file
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas
      .getContext("2d")
      ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.9)
    )
    if (!blob) return file
    const name = file.name.replace(/\.[^.]+$/, "") || "photo"
    return new File([blob], `${name}.jpg`, {
      type: "image/jpeg",
      lastModified: file.lastModified,
    })
  } finally {
    bitmap.close()
  }
}
