import type { NichePresets, PresetSeed } from "../types"

/**
 * Listing tools, modeled on Higgsfield Property Studio's photo formats
 * (Enhance, Virtual Staging, Renovation, Floor plan to 3D, Flash Tour) but
 * built on public-API models. Image tools edit the agent's own photo with
 * Marketing Studio Flare (GPT Image 2.5), which keeps the room's geometry.
 * Covers and "before" examples in /public/niches/real-estate were generated
 * with these exact templates.
 */
const MEDIA = "/niches/real-estate"

/** Shared tail of every staging template: furnish, never rebuild. */
const KEEP_ROOM =
  "Keep the architecture, walls, windows, doors, floors, ceiling, light direction and camera angle exactly as in the photo; only add furnishings. Photorealistic real estate listing photo."

const PHOTO_EDIT = { quality: "high", resolution: "2k", aspectRatio: "3:2" }

const STAGING_PHOTO = {
  label: "a photo of the empty room",
  hint: "Optional notes — e.g. “home office”, “keep the fireplace clear”",
}

const STAGED = "Virtually staged"

/**
 * PLACEHOLDER PRICE — Dave picks the real one. Flat credits for one floor
 * plan walkthrough, on either model. One 30 s 1080p run costs about $2.40 on
 * MAGI-2, the default (480 credits at the usual 2× markup), and $6.00 on the
 * Wan 3.0 alternate (1,200).
 */
export const WALKTHROUGH_CREDITS = 1500

const WALKTHROUGH_PROMPT =
  'Narrated real estate walkthrough video of the home in the reference images. The first image is the floor plan: follow its exact room layout, proportions, doors and windows, and tour the rooms in a natural path starting at the front entry, the way a buyer would walk through. Any other images show the furnished 3D layout or photos of the rooms: match their finishes, colors and furniture. One smooth, continuous, stabilized gimbal camera move at eye level, bright natural daylight, photorealistic interiors, no people, no on-screen text or labels. Audio: a warm, professional real estate narrator voiceover in clear English at a relaxed pace, reading this script: "{subject}". Soft, light background music under the voice.'

const WALKTHROUGH_SCRIPT =
  "Welcome home. Step inside and take a look around: an open, light-filled layout, a kitchen made for gathering, and bedrooms with room to grow. Schedule your private showing today."

const WALKTHROUGH_PHOTO = {
  label: "a floor plan image",
  hint: "Narration script, e.g. “Welcome to 12 Oak Lane: three bedrooms, two baths…” Leave blank for a general intro.",
}

const WALKTHROUGH_LABEL =
  "Virtual walkthrough — concept rendering, not actual footage"
const CONCEPT = "Concept rendering — not current condition"

const SEED: PresetSeed[] = [
  {
    slug: "staging-modern",
    title: "Modern Staging",
    description:
      "Furnish an empty room with clean contemporary pieces — the walls, windows and camera angle stay exactly as shot.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate: `Virtually stage this empty room with modern contemporary furniture and decor: a low-profile sofa or bed to suit the room, neutral textiles, a large area rug, a few plants and simple wall art. ${KEEP_ROOM}`,
    settings: PHOTO_EDIT,
    category: "Staging",
    order: 1,
    photo: STAGING_PHOTO,
    disclosure: STAGED,
    before: `${MEDIA}/before/empty-living.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "staging-scandinavian",
    title: "Scandinavian Staging",
    description:
      "Light oak, linen and greenery: a calm, bright staging style that photographs beautifully.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate: `Virtually stage this empty room in a Scandinavian style: light oak and white furniture, soft linen bedding or upholstery, a wool throw, a jute rug, a paper pendant lamp and a few green plants. ${KEEP_ROOM}`,
    settings: PHOTO_EDIT,
    category: "Staging",
    order: 2,
    photo: STAGING_PHOTO,
    disclosure: STAGED,
    before: `${MEDIA}/before/empty-bedroom.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "staging-farmhouse",
    title: "Farmhouse Staging",
    description:
      "Warm wood, slipcovered linen and black metal accents for family homes and suburban listings.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate: `Virtually stage this empty room in a modern farmhouse style: a slipcovered linen sofa, warm reclaimed-wood tables, black metal accents, woven baskets, a vintage-style rug and greenery in ceramic pots. ${KEEP_ROOM}`,
    settings: PHOTO_EDIT,
    category: "Staging",
    order: 3,
    photo: STAGING_PHOTO,
    disclosure: STAGED,
    before: `${MEDIA}/before/empty-living.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "staging-luxury",
    title: "Luxury Staging",
    description:
      "Velvet, marble, brass and a statement chandelier for high-end listings.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate: `Virtually stage this empty room in a luxury style: an upholstered velvet bed or sofa, marble and brass accents, a statement chandelier, layered textured bedding and throws, a large abstract artwork and a plush rug. ${KEEP_ROOM}`,
    settings: PHOTO_EDIT,
    category: "Staging",
    order: 4,
    photo: STAGING_PHOTO,
    disclosure: STAGED,
    before: `${MEDIA}/before/empty-bedroom.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "enhance-listing",
    title: "Listing Enhance",
    description:
      "Fix dim, yellow phone photos: brighter exposure, true colors, straight lines and the clutter cleared away.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate:
      "Enhance this real estate photo: brighten and balance the exposure, correct the white balance to clean neutral daylight, straighten the verticals, open the blinds to let natural light in, and remove clutter, laundry, toys and personal items. Keep the room, its furniture and its architecture the same. Professional real estate listing photo.",
    settings: PHOTO_EDIT,
    category: "Enhance",
    order: 5,
    photo: {
      label: "a listing photo",
      hint: "Optional notes — e.g. “keep the bookshelf”, “remove the TV”",
    },
    disclosure: "Digitally enhanced",
    before: `${MEDIA}/before/cluttered-living.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "day-to-dusk",
    title: "Day to Dusk",
    description:
      "Turn a daytime exterior into a twilight shot: blue-hour sky, glowing windows, lit porch.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate:
      "Convert this daytime exterior photo into a twilight listing photo: a deep blue dusk sky with a soft warm glow on the horizon, warm interior lights glowing in every window, porch and landscape lights on. Keep the house, roofline, landscaping and camera angle exactly the same. Photorealistic real estate photo.",
    settings: PHOTO_EDIT,
    category: "Enhance",
    order: 6,
    photo: {
      label: "a daytime exterior photo",
      hint: "Optional notes — e.g. “keep the garage door closed”",
    },
    disclosure: "Virtual twilight",
    before: `${MEDIA}/before/exterior-day.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "curb-appeal",
    title: "Curb Appeal",
    description:
      "Green the lawn, blue the sky and tidy the beds — the house itself stays untouched.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate:
      "Improve the curb appeal of this exterior photo: a lush, freshly mowed green lawn, a bright blue sky with a few soft clouds, tidy mulched flower beds with seasonal flowers. Keep the house, its colors, windows, roof, driveway and camera angle exactly the same. Photorealistic real estate listing photo.",
    settings: PHOTO_EDIT,
    category: "Enhance",
    order: 7,
    photo: {
      label: "an exterior photo",
      hint: "Optional notes — e.g. “add a few potted plants by the door”",
    },
    disclosure: "Digitally enhanced",
    before: `${MEDIA}/before/exterior-day.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "renovate-kitchen",
    title: "Kitchen Remodel",
    description:
      "Show buyers what a dated kitchen could become: shaker cabinets, quartz, new floors — same layout.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate:
      "Show this kitchen fully renovated in a modern style: white shaker cabinets, quartz countertops, a subway tile backsplash, stainless steel appliances, modern pendant and recessed lighting and wide-plank light oak floors. Keep the room's layout, windows, doorways, ceiling height and camera angle exactly the same. Photorealistic interior photo.",
    settings: PHOTO_EDIT,
    category: "Renovation",
    order: 8,
    photo: {
      label: "a photo of the kitchen",
      hint: "Optional notes — e.g. “navy island”, “brass hardware”",
    },
    disclosure: CONCEPT,
    before: `${MEDIA}/before/dated-kitchen.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "refresh-paint-floors",
    title: "Paint & Floors",
    description:
      "Fresh warm-white walls and wide-plank oak floors: the quick refresh buyers imagine first.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate:
      "Refresh this room: repaint the walls a warm white, replace the floor covering with wide-plank light oak hardwood, and update the trim and doors to a crisp white. Keep the layout, windows, doors, ceiling, light direction and camera angle exactly the same, with no furniture added. Photorealistic real estate listing photo.",
    settings: PHOTO_EDIT,
    category: "Renovation",
    order: 9,
    photo: {
      label: "a photo of the room",
      hint: "Optional notes — e.g. “sage green walls”, “dark walnut floors”",
    },
    disclosure: CONCEPT,
    before: `${MEDIA}/before/empty-bedroom.jpg`,
    coverAspect: 16 / 9,
  },
  {
    slug: "floor-plan-3d",
    title: "Floor Plan to 3D",
    description:
      "Turn a flat 2D plan into a photoreal, furnished 3D cutaway buyers can read at a glance.",
    surface: "image",
    modelId: "marketing-image-flare",
    promptTemplate:
      "Turn this 2D floor plan into a photoreal 3D isometric cutaway render of the same home, seen from above at an angle with the roof removed. Follow the exact wall layout, room proportions, doors and windows from the plan, and furnish each room to match its label. Soft daylight, white walls, light wood floors, clean white background, no text or labels.",
    settings: { ...PHOTO_EDIT, aspectRatio: "4:3" },
    category: "Floor plans",
    order: 10,
    photo: {
      label: "a floor plan image",
      hint: "Optional notes — e.g. “coastal style furniture”",
    },
    disclosure: "Concept rendering",
    before: `${MEDIA}/before/floor-plan.jpg`,
    coverAspect: 4 / 3,
  },
  {
    // Modeled on Property Studio's narrated Walkthrough. The REST API has no
    // text-to-speech or stitching, so this is one MAGI-2 run: the floor plan
    // (plus an optional Floor Plan to 3D render and room photos) as image
    // references, and the narration as native audio from the script.
    // MAGI-2 is the default (owner's choice, Nov 29 2026); Wan 3.0 is the
    // alternate below.
    slug: "floor-plan-walkthrough",
    title: "Floor Plan Walkthrough",
    description:
      "Upload a floor plan and get a 30-second narrated walkthrough video that follows its layout room by room. Add the 3D render or room photos for a closer match.",
    surface: "video",
    modelId: "magi-2",
    promptTemplate: WALKTHROUGH_PROMPT,
    emptySubject: WALKTHROUGH_SCRIPT,
    settings: { aspectRatio: "16:9", duration: 30, generateAudio: true },
    category: "Floor plans",
    order: 11,
    photo: WALKTHROUGH_PHOTO,
    disclosure: WALKTHROUGH_LABEL,
    mediaMode: "references",
    coverAspect: 16 / 9,
    credits: WALKTHROUGH_CREDITS,
  },
  {
    slug: "floor-plan-walkthrough-wan",
    title: "Floor Plan Walkthrough (Wan 3.0)",
    description:
      "The same narrated 30-second floor plan walkthrough, rendered with the Wan 3.0 model in 1080p with native sound.",
    surface: "video",
    modelId: "wan-3",
    promptTemplate: WALKTHROUGH_PROMPT,
    emptySubject: WALKTHROUGH_SCRIPT,
    settings: {
      aspectRatio: "16:9",
      duration: 30,
      resolution: "1080p",
      generateAudio: true,
    },
    category: "Floor plans",
    order: 12,
    photo: WALKTHROUGH_PHOTO,
    disclosure: WALKTHROUGH_LABEL,
    mediaMode: "references",
    coverAspect: 16 / 9,
    credits: WALKTHROUGH_CREDITS,
  },
  {
    slug: "flash-tour",
    title: "Flash Tour",
    description:
      "Drop in 3–5 listing photos and get a fast-cut, speed-ramped video tour sized for Reels and TikTok.",
    surface: "video",
    modelId: "seedance-2.5",
    promptTemplate:
      "Fast-cut real estate video tour of the home in the reference photos: quick, energetic cuts with speed-ramped gimbal moves through each room in the order given. Keep every room exactly as in the photos, bright natural light, smooth stabilized camera, no people, no text.",
    settings: {
      aspectRatio: "9:16",
      duration: 10,
      resolution: "720p",
      generateAudio: false,
    },
    category: "Video",
    order: 13,
    photo: {
      label: "3–5 listing photos",
      hint: "Optional notes — e.g. “end on the backyard”, “slower pace”",
    },
    mediaMode: "references",
    coverAspect: 16 / 9,
  },
  {
    slug: "exterior-reveal",
    title: "Exterior Reveal",
    description:
      "A slow cinematic drone push-in on the front of the home — the opening shot for any listing video.",
    surface: "video",
    modelId: "kling-3-std",
    promptTemplate:
      "Slow, smooth cinematic drone push-in toward the house in the photo. Gentle breeze in the trees, warm window lights, stable elegant real estate film camera move, no cuts. Keep the house exactly as in the photo, no people, no text.",
    settings: { duration: 5, generateAudio: false },
    category: "Video",
    order: 14,
    photo: {
      label: "an exterior photo",
      hint: "Optional notes — e.g. “orbit to the left”, “end on the front door”",
    },
    coverAspect: 16 / 9,
  },
]

export const presets: NichePresets = {
  categories: ["Staging", "Enhance", "Renovation", "Floor plans", "Video"],
  seed: SEED,
  coverDir: `${MEDIA}/presets`,
  loops: {
    "flash-tour": `${MEDIA}/hero/flash-tour.mp4`,
    "exterior-reveal": `${MEDIA}/hero/hero.mp4`,
  },
}
