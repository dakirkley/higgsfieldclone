/**
 * Download an image with a disclosure label ("Virtually staged") burned into
 * its bottom-left corner, as MLS rules require for altered listing photos.
 * Needs the same CORS access as `downloadMedia` (R2 allows GET from our origin).
 */
export async function downloadLabeled(
  url: string,
  label: string,
  filename = "listing-photo-labeled.jpg"
): Promise<void> {
  const response = await fetch(url, { mode: "cors", credentials: "omit" })
  if (!response.ok) throw new Error("Could not load the image to label.")
  const bitmap = await createImageBitmap(await response.blob())
  const canvas = document.createElement("canvas")
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Your browser can't label images.")
  context.drawImage(bitmap, 0, 0)
  bitmap.close()

  const size = Math.max(16, Math.round(canvas.width * 0.018))
  const pad = Math.round(size * 0.7)
  context.font = `600 ${size}px Inter, system-ui, sans-serif`
  const width = context.measureText(label).width + pad * 2
  const height = size + pad * 1.4
  const x = pad
  const y = canvas.height - pad - height
  context.fillStyle = "rgba(0, 0, 0, 0.62)"
  context.beginPath()
  context.roundRect(x, y, width, height, Math.round(size * 0.35))
  context.fill()
  context.fillStyle = "#ffffff"
  context.textBaseline = "middle"
  context.fillText(label, x + pad, y + height / 2)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92)
  )
  if (!blob) throw new Error("Could not create the labeled image.")
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = href
  anchor.download = filename
  anchor.rel = "noopener"
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 10_000)
}
