// MAGI-2 (Sand AI) — text / image / reference to video, 1080p with native audio.
// Sources (Higgsfield's API reference for the model, on open.higgsfield.ai):
//   https://open.higgsfield.ai/models/sand/magi-2/text-to-video/api-reference
//   https://open.higgsfield.ai/models/sand/magi-2/image-to-video/api-reference
//   https://open.higgsfield.ai/models/sand/magi-2/reference-to-video/api-reference
// All three take prompt, duration (4–30), resolution ("1080p" only),
// aspect_ratio, generate_audio and seed. Image-to-video takes image_url
// (+ optional end_image_url); reference-to-video takes image_urls (≤10),
// video_urls (≤5) and audio_urls (≤5). The prompt is required for
// text-to-video only. Not exposed: seed. One MAGI-2 generation runs at a
// time per account; the rest queue on Higgsfield's side.
import {
  assertFramesOrReferences,
  compact,
  first,
  promptText,
  requirePrompt,
  urls,
} from "../mappers"
import type { GenerationPlane, ModelEntry, PlatformRequest } from "../types"

const DOCS = "https://open.higgsfield.ai/models/sand/magi-2"
const PREFIX = "sand/magi-2"

function mapMagi2(plane: GenerationPlane): PlatformRequest {
  assertFramesOrReferences(plane)
  const start = first(plane, "start")
  const refs = urls(plane, "reference")
  const videos = urls(plane, "video")
  const audios = urls(plane, "audio")
  const shared = {
    duration: plane.settings.duration,
    resolution: "1080p",
    aspect_ratio: plane.settings.aspectRatio,
    generate_audio: plane.settings.generateAudio,
  }
  if (start)
    return {
      path: `${PREFIX}/image-to-video`,
      body: compact({
        ...shared,
        prompt: promptText(plane),
        image_url: start,
        end_image_url: first(plane, "end"),
      }),
    }
  if (refs.length || videos.length || audios.length)
    return {
      path: `${PREFIX}/reference-to-video`,
      body: compact({
        ...shared,
        prompt: promptText(plane),
        image_urls: refs.length ? refs : undefined,
        video_urls: videos.length ? videos : undefined,
        audio_urls: audios.length ? audios : undefined,
      }),
    }
  return {
    path: `${PREFIX}/text-to-video`,
    body: compact({ ...shared, prompt: requirePrompt(plane, "MAGI-2") }),
  }
}

export const magi2: ModelEntry = {
  id: "magi-2",
  label: "MAGI-2",
  surface: "video",
  family: "MAGI",
  provider: "Sand AI",
  icon: "higgsfield",
  description:
    "Up to 30 s at 1080p with native sound, from text, start and end frames, or image, video and audio references.",
  bestFor: "Long 1080p shots with sound at a low price",
  badges: ["NEW", "AUDIO"],
  category: "GENERAL",
  roles: { start: 1, end: 1, reference: 10, video: 5, audio: 5 },
  mediaModes: [
    { id: "frames", label: "Frames", roles: { start: 1, end: 1 } },
    {
      id: "references",
      label: "References",
      roles: { reference: 10, video: 5, audio: 5 },
      requireAny: true,
    },
  ],
  settings: {
    aspectRatio: {
      type: "enum",
      values: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
      default: "16:9",
      label: "Aspect ratio",
    },
    duration: {
      type: "range",
      min: 4,
      max: 30,
      default: 5,
      unit: "s",
      label: "Duration",
    },
    generateAudio: {
      type: "boolean",
      default: true,
      label: "Generate audio",
      hint: "Native soundtrack, effects and voice.",
    },
  },
  order: 135,
  docs: [
    `${DOCS}/text-to-video/api-reference`,
    `${DOCS}/image-to-video/api-reference`,
    `${DOCS}/reference-to-video/api-reference`,
  ],
  toPlatform: mapMagi2,
}

const models = [magi2]
export default models
