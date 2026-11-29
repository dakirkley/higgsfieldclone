import type { Niche } from "../types"

import { presets } from "./presets"

/**
 * Agent Hero — listing media for real estate agents (placeholder brand and
 * domain until the owner picks the real ones). Media in /public/niches/real-estate
 * was generated with GPT Image 2.5 Flare and MAGI-2 on Higgsfield.
 */
const MEDIA = "/niches/real-estate"

export const realEstateNiche: Niche = {
  id: "real-estate",
  brand: {
    name: "Agent Hero",
    tagline: "Show-ready listing media from the photos you already have",
    description:
      "Agent Hero turns listing photos into show-ready media: virtual staging, twilight shots, renovation previews, 3D floor plans, narrated floor plan walkthroughs and video tours — with MLS disclosure labels built in.",
    titleSuffix: "AI listing media for real estate agents",
    // Placeholders until the domain is set up (see docs/decisions.md → Niche packs).
    productionUrl: "https://agent-hero-pi.vercel.app",
    supportEmail: "support@agenthero.example",
    // Resend's shared test sender: delivers only to the Resend account owner
    // until a sending domain is verified and EMAIL_FROM is set.
    emailFrom: "Agent Hero <onboarding@resend.dev>",
    creatorFallback: "Agent Hero member",
    ogImage: `${MEDIA}/presets/staging-modern.jpg`,
    logoSrc: `${MEDIA}/logo.svg`,
  },
  theme: { accent: "#f6c453", accentHighlight: "#ffe08a" },
  home: {
    hero: {
      eyebrow: "AI listing media for real estate agents",
      title: ["Every listing,", "show-ready."],
      body: "Stage empty rooms, fix dim photos, preview renovations and turn listing photos into video tours — in minutes, from the photos you already have.",
      primary: { label: "Stage a room", href: "/image?preset=staging-modern" },
      secondary: { label: "Browse tools", href: "/effects" },
      video: `${MEDIA}/hero/hero.mp4`,
      poster: `${MEDIA}/hero/hero.jpg`,
      scrim: true,
    },
    promo: {
      title: ["One upload.", "Every listing asset."],
      bullets: [
        "Virtual staging in four styles",
        "Twilight, curb appeal and photo fixes",
        "Labeled downloads for MLS disclosure",
      ],
      cta: { label: "See plans & credits", href: "/pricing" },
      image: `${MEDIA}/presets/staging-modern.jpg`,
    },
    toolIds: [
      "marketing-image-flare",
      "seedance-2.5",
      "kling-3-std",
      "qwen-image-3",
      "ideogram-4",
      "kling-o3",
    ],
    sections: {
      effects: {
        title: "Listing tools",
        description:
          "Stage, fix, renovate and tour. Pick a tool, upload a photo, generate.",
        cta: "Try a tool",
      },
      models: {
        title: "Models",
        description:
          "The image and video models behind every tool. Open one directly for custom edits.",
      },
      community: {
        title: "Community",
        description:
          "Listing media other agents chose to share. Open any piece to see how it was made.",
      },
    },
    closing: {
      title: ["Your next listing", "starts with one photo."],
      body: "Upload a room, pick a tool, press Generate. Keep the results in your library and download them labeled for the MLS.",
      image: `${MEDIA}/presets/day-to-dusk.jpg`,
      primary: { label: "Stage a room", href: "/image?preset=staging-modern" },
    },
  },
  effects: {
    navLabel: "Tools",
    itemLabel: "tool",
    title: "Listing tools",
    description:
      "Virtual staging, photo fixes, renovation previews, 3D floor plans, floor plan walkthroughs and video tours. Pick a tool, upload your photo and generate.",
    ogImage: `${MEDIA}/presets/staging-scandinavian.jpg`,
    eyebrow: { label: "Try for free", href: "/image?preset=staging-modern" },
  },
  showcase: [
    {
      src: `${MEDIA}/presets/staging-modern.jpg`,
      chip: "Virtual Staging",
      title: "Furnish empty rooms",
      caption: "Four styles, same room, same camera angle.",
    },
    {
      src: `${MEDIA}/presets/day-to-dusk.jpg`,
      chip: "Day to Dusk",
      title: "Golden hour, every listing",
      caption: "Turn a daytime exterior into a twilight shot.",
    },
    {
      src: `${MEDIA}/presets/renovate-kitchen.jpg`,
      chip: "Kitchen Remodel",
      title: "Sell the potential",
      caption: "Show buyers what a dated room could become.",
    },
    {
      src: `${MEDIA}/presets/floor-plan-3d.jpg`,
      chip: "Floor Plan to 3D",
      title: "Plans buyers understand",
      caption: "Turn a flat plan into a photoreal 3D view.",
    },
  ],
  headlines: {
    video: {
      create: [
        "Turn listing photos into video",
        "One exterior photo for a cinematic reveal, or 3–5 photos for a Flash Tour.",
      ],
      edit: [
        "Edit any video with words",
        "Upload a clip, describe the change, keep the framing.",
      ],
      motion: [
        "Copy any motion",
        "Give us a motion clip and an image; we transfer every move.",
      ],
    },
    image: {
      create: [
        "Make every listing photo shine",
        "Upload a photo, then pick a tool — staging, twilight, renovation and more.",
      ],
      edit: [
        "Edit photos with words",
        "Attach a photo and describe the change.",
      ],
      motion: ["Start creating", "Describe what you want to see."],
    },
    audio: {
      create: [
        "Turn text into sound",
        "Voices, effects and music from a single prompt.",
      ],
      edit: ["Edit audio", "Describe the change you want."],
      motion: ["Design a voice", "Describe the voice you need."],
    },
  },
  steps: {
    image: [
      {
        title: "Upload a photo",
        body: "Any listing photo — from your phone or your photographer.",
        image: `${MEDIA}/before/empty-living.jpg`,
      },
      {
        title: "Pick a tool",
        body: "Staging, twilight, renovation or a quick cleanup.",
        image: `${MEDIA}/presets/staging-scandinavian.jpg`,
      },
      {
        title: "Download labeled",
        body: "Results carry the disclosure label the MLS requires.",
        image: `${MEDIA}/presets/staging-modern.jpg`,
      },
    ],
    video: [
      {
        title: "Add photos",
        body: "One exterior for a reveal, or 3–5 rooms for a Flash Tour.",
        image: `${MEDIA}/presets/curb-appeal.jpg`,
      },
      {
        title: "Choose a move",
        body: "Drone push-in, fast-cut tour or your own direction.",
        image: `${MEDIA}/hero/dusk.jpg`,
      },
      {
        title: "Get video",
        body: "Your clip lands in History, ready for Reels and the MLS.",
        image: `${MEDIA}/presets/renovate-kitchen.jpg`,
      },
    ],
    audio: [
      {
        title: "Write a prompt",
        body: "Describe the sound, voice or music you want.",
        image: `${MEDIA}/presets/staging-farmhouse.jpg`,
      },
      {
        title: "Add a reference",
        body: "Optionally attach audio to steer the result.",
        image: `${MEDIA}/presets/staging-luxury.jpg`,
      },
      {
        title: "Get audio",
        body: "Listen, download or use it in a video.",
        image: `${MEDIA}/presets/curb-appeal.jpg`,
      },
    ],
  },
  footer: {
    tagline: ["Every listing,", "show-ready."],
    columns: [
      {
        title: "Tools",
        links: [
          { label: "Virtual staging", href: "/effects/staging-modern" },
          { label: "Day to dusk", href: "/effects/day-to-dusk" },
          { label: "Kitchen remodel", href: "/effects/renovate-kitchen" },
          { label: "Floor plan to 3D", href: "/effects/floor-plan-3d" },
          { label: "Flash Tour", href: "/effects/flash-tour" },
        ],
      },
      {
        title: "Create",
        links: [
          { label: "Image", href: "/image" },
          { label: "Video", href: "/video" },
          { label: "All tools", href: "/effects" },
        ],
      },
      {
        title: "Models",
        links: [
          {
            label: "Marketing Image 2.5",
            href: "/image?model=marketing-image-flare",
          },
          { label: "Seedance 2.5", href: "/video?model=seedance-2.5" },
          { label: "Kling 3.0", href: "/video?model=kling-3-std" },
        ],
      },
    ],
  },
  familyMedia: {
    "Marketing Studio": { cover: `${MEDIA}/presets/staging-modern.jpg` },
    Seedance: {
      cover: `${MEDIA}/presets/curb-appeal.jpg`,
      loop: `${MEDIA}/hero/flash-tour.mp4`,
    },
    Kling: {
      cover: `${MEDIA}/hero/dusk.jpg`,
      loop: `${MEDIA}/hero/hero.mp4`,
    },
    Qwen: { cover: `${MEDIA}/presets/enhance-listing.jpg` },
    Grok: { cover: `${MEDIA}/presets/staging-luxury.jpg` },
    Ideogram: { cover: `${MEDIA}/presets/floor-plan-3d.jpg` },
  },
  /** Listing work: photo edits, flyer text, and photo-to-video. */
  models: {
    include: [
      "marketing-image-flare",
      "marketing-image-sunburst",
      "qwen-image-3",
      "grok-image-2",
      "ideogram-4",
      "seedance-2.5",
      "wan-3",
      "magi-2",
      "kling-3-std",
      "kling-3-pro",
      "kling-o3",
    ],
  },
  presets,
  plans: {
    free: {
      tagline: "Try every listing tool with your sign-up credits",
      features: [
        { label: "Every listing tool", included: true },
        { label: "Personal library and projects", included: true },
        { label: "Labeled downloads for MLS", included: true },
        { label: "Parallel generations", included: false },
        { label: "Commercial use", included: false },
      ],
    },
    starter: {
      name: "Agent",
      tagline: "For agents with a few listings a month",
    },
    plus: { name: "Team", tagline: "For busy agents and small teams" },
    ultra: { name: "Brokerage", tagline: "For brokerages and media teams" },
  },
  mock: {
    imageDirs: ["niches/real-estate/presets"],
    videoDirs: ["niches/real-estate/hero"],
  },
}
