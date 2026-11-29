# Decisions

Every default the brief left to us, and every place the sources disagree.
Newest decisions go at the bottom of each section.

## Brand values (brief placeholders)

| Placeholder | Value | Why |
|---|---|---|
| `BRAND_NAME` | **Vireo** | A small green songbird: short, ownable, and the lime accent reads as its plumage. |
| `APP_SLUG` | `vireo-studio` | |
| `PRODUCTION_URL` | `https://vireo.studio` | Placeholder domain; change in env (`APP_URL`, `AUTH_URL`). |
| `EMAIL_FROM` | `Vireo <login@vireo.studio>` | Domain must be verified in Resend before launch. |
| `SUPPORT_EMAIL` | `support@vireo.studio` | |
| `CREDIT_MARKUP` | `2.0` | Sell at 2× the Higgsfield API cost; with `CREDIT_USD_VALUE=0.01` a $0.094 image costs 19 credits. |

## Sources and precedence

1. **Live docs win for API behavior, template wins for UI** (brief §0.3). Model
   files are written from the docs' per-workflow JSON schemas; the template's
   generic `imageModel()` / `videoModel()` defaults are *not* used for any
   model whose documented schema differs from them (all of them, in practice).
2. **Console price list unavailable** (needs the owner's login). We use the
   documented estimate endpoint instead — see Pricing.
3. **`/models` on the API** answers 401 without credentials but is undocumented,
   so we don't depend on it.
4. **CLI `MODELS.md` names are job-set types**, not REST paths (brief §1a). It
   was not used as a source for any REST path.
5. **License:** `higgsfield-ai/app-templates` has no LICENSE file as of
   2026-09-26 (commit `b29cdab`). Higgsfield publishes it as a public shadcn
   registry for scaffolding apps on its API, which is our use. Template
   attribution comments are kept. **Re-check for a LICENSE before launch.**

## Docs vs template (docs win)

| Area | Template | Docs | Resolution |
|---|---|---|---|
| API host | `HF_API_BASE_URL=https://platform.higgsfield.ai` | `https://api.higgsfield.ai` everywhere | Default `https://api.higgsfield.ai`; env-overridable. |
| Flux 2, Flux 3, DoP | model files present | absent from the 82-entry catalog | Listed as **Unverified**, not in the picker. |
| Seedance 2.0 Fast / Mini | `bytedance/seedance-2.0/{fast,mini}` | only base 2.0 workflows | **Unverified**. |
| Seedance 2.5 Edit/Extend video refs | `video: 10` | source video counts toward the 10-video cap → ≤9 extra | `video: 9`; total media ≤ 50 enforced. |
| Grok Imagine Video 1.5 | `{ reference: 8, video: 3 }` via generic mapper | `image_url` **or** `image_urls` ≤7 + `audio_url` ≤1; no `video_urls`; 1080p only without refs | Custom mapper per docs. |
| Wan 2.6 | generic: `aspect_ratio` + duration 4–10 | t2v/i2v have no `aspect_ratio`; duration ∈ {5,10,15}; r2v takes 1–3 **videos** | Custom mapper; three modes. |
| Hailuo 2.3 | generic: sends `aspect_ratio`, `resolution` | neither field exists; duration ∈ {6,10}; `prompt_optimizer` | Custom mapper. |
| Kling 2.5 Turbo | standard i2v only | + Pro t2v and Pro i2v; `cfg_scale`, `negative_prompt`; duration ∈ {5,10} | Two entries (Pro, Standard). |
| Kling 2.6 | duration range 4–10, no sound | duration ∈ {5,10}; `sound` on/off; `cfg_scale` | Custom mapper. |
| Kling 2.6 Motion Control | missing | `kling-video/motion-control/{std,pro}` | Added. |
| Kling O3 / Omni | first-last-frame only | + image-reference, video-edit, video-reference; O3 `mode` std/pro/4k, `sound` default off | Added all workflows. |
| Kling Motion Control | image + video optional | both **required** | `requiredRoles: ["start","source"]` (motion video is the `source` slot, labelled “Motion video”). |
| LTX-2.5 | `t2v()` helper cannot derive the i2v path (path ends in `/fast`) | `…/image-to-video/{fast,pro}` with `end_image_url`; duration ∈ {6,8,10}; fps | Custom mapper with i2v. |
| MiniMax H3, Happy Horse, Wan 2.7, Wan 3.0, PixVerse | text + generic image path only | reference-to-video workflows, end frames, model-specific ranges | Custom mappers per docs. |
| Cinema Studio 4.0, Genjutsu, Marketing Studio Image, Soul (v1) | missing | documented | Added. |
| Seedance 2.5 text-to-video page | — | one page of 81 was not re-read after a tool-permission denial; the endpoint is confirmed by the family page's workflow table and the template mapper | Uses the template mapper (`aspect_ratio`, `duration`, `resolution`, `generate_audio`, `bitrate_mode`), the same fields the sibling i2v/r2v pages document. Re-verify when convenient. |

## Architecture

- **Template scaffold, not a rewrite.** UI components, Quanta tokens, catalog
  contract, polling lessons and upload contract come from the template.
- **Server client:** keep the template's thin `fetch` client
  (`generation/platform.ts`) moved to `lib/higgsfield/client.ts` with
  `server-only`, retries (429/5xx with exponential backoff + full jitter, max 3,
  8 s deadline) for **status/cancel/estimate/upload** only. Submits are **not**
  auto-retried after an ambiguous failure because the docs say submissions do
  not accept an idempotency key; ambiguous submits stay `pending_submit` for the
  reconciler. (Chosen over `@higgsfield/client` v2: fewer moving parts, and the
  template's client already matches the documented contract.)
- **Double-submit guard:** the generation document is created (and credits
  debited) in one transaction *before* the platform call, with a unique
  `submitKey` (client-generated UUID per Generate press). A second press with
  the same key hits the unique index and returns the existing generation.
- **Webhook auth:** docs describe no signature. URL carries
  `gid` + `t = HMAC-SHA256(gid, HF_WEBHOOK_SECRET)` (constant-time compare);
  the payload is never trusted — we re-fetch `GET /requests/{id}/status`.
- **Polling:** the browser polls our `GET /api/generations/status?ids=` (DB
  only) every 3.5 s while anything is in flight — never a server action.
- **Media storage:** Cloudflare R2 via `@aws-sdk/client-s3` + `lib-storage`
  streaming upload. Local dev without R2 credentials falls back to a
  filesystem driver under `.data/media` served by `/api/media/[...key]`
  (development only; production boot fails without R2 env).
- **Email in dev:** without `AUTH_RESEND_KEY` in development, magic links are
  printed to the server log. Production boot fails without it.
- **Env validation:** `lib/env.ts` (zod) validates at boot; production requires
  every service key, development allows the documented fallbacks and prints
  one warning line per fallback.

## Auth

- Auth.js v5, Resend provider (magic link only), MongoDB adapter, database
  sessions, session exposes `user.id` + `user.role` only.
- Rate limits (Mongo TTL collection `rate_limits`): 5 magic-link sends / email /
  hour, 20 / IP / hour; disposable-domain blocklist on (small static list,
  config flag `BLOCK_DISPOSABLE_EMAIL`).
- Signed-out users can browse and open generators; Generate/Upload opens the
  auth modal and the dock state is preserved in localStorage (it already is).

## Credits and pricing

- `credits = ceil(hfUsd × CREDIT_MARKUP / CREDIT_USD_VALUE)`, min 1.
- `priceFor(modelId, settings, media)` is pure, shared by UI and server, unit
  tested. Rules per model: `per_image` (× batch), `per_second` (× duration,
  optional per-resolution multipliers), `flat`, and `per_second_of_source`
  (edit/motion endpoints whose duration follows the source video; billed on a
  declared max — see below).
- **Source-duration models** (Seedance Edit, Kling Motion Control, Genjutsu,
  Kling O3/Omni edit): output length follows the uploaded video, which we can't
  measure before submit without ffprobe. v1 charges for the documented
  **maximum** (e.g. 30 s) up front and **refunds the difference** at finalize
  when the platform reports a shorter output (duration probed from the MP4
  `mvhd` box). Recorded as a `generation_refund` partial with `refType:
  "generation-adjust"`.
- **Three price sources** (`PriceRule.source`): `estimate` (synced from
  `POST /estimate`), `description` (hand-derived from the pricing text that
  token-metered endpoints return instead of numbers — e.g. Seedance 2.5 at
  $0.0214 per 1,000 video tokens, i.e. $0.4622/s at 720p 16:9) and
  `placeholder` (unverified; priced for the local mock only and **not sold on
  the live API** until an admin sets a price). Token-metered models also bill
  input videos: `inputVideo` adds their seconds and applies the 0.6× with-video
  rate; unknown input lengths count as the rule's maximum. MiniMax H3's extra
  reference images use `perItem`.
- **Estimate guard:** before submitting, the server calls
  `POST /estimate/{path}` with the exact body (1.5 s timeout). If the live USD
  would make our price a loss (`liveUsd > credits × CREDIT_USD_VALUE`), the
  submit is refused with "This setting is being repriced — try again shortly"
  and the model is flagged in admin. If the estimate call fails, the submit
  proceeds on the table price (fail-open, logged).
- **Buckets:** `subscription` credits are **reset** on each paid subscription
  invoice; `topup` credits never expire. Spend subscription first. Both are
  flags in `lib/billing/config.ts` (`SUBSCRIPTION_RESETS=true`,
  `SPEND_ORDER=["subscription","topup"]`).
- `SIGNUP_BONUS_CREDITS` default **0** in `.env.example` per the brief; our
  suggested launch value is 50 (enough for ~2 images to try the product).

## Plans (amounts TBD — owner decision)

Structure mirrors higgsfield: Free / Starter / Plus / Ultra, monthly + annual
("20% OFF"), plus three top-up packs. Credit allowances and prices are
`TBD` in `lib/billing/plans.ts` and are the one thing we need from the owner.
Concurrency defaults (parallel generations): Free 1/1, Starter 2 video / 4
image, Plus 6 / 8, Ultra 8 / 12.

## UI

- Dark only, Quanta tokens, lime `#d1fe17` as `--primary`, reserved for the
  Generate CTA and active states.
- Top navigation added (the template's "no app header" rule is overridden by
  the brief: the site's layout is the source of truth for page structure).
- The template's projects-first sidebar moves into `/assets` (Projects rail);
  generator pages use the site's left control panel + right canvas.
- **Audio nav item hidden** while the catalog has no audio models (see
  `model-catalog.md`); appears automatically when one is added.
- **Niche packs (2026-10-13):** one codebase serves several brands, one per
  deployment, chosen by `NEXT_PUBLIC_NICHE` at build time (`niches/<id>/`).
  Rejected: a repo per niche (every billing/ledger fix would be repeated per
  copy) and one multi-tenant deployment (shared database and Stripe account
  across brands; revisit once several niches are live). A pack is plain data
  (no `lib/**` imports) so client components, scripts and the mock read it.
  The model filter narrows `MODELS` in `generation/catalog/index.ts`, so the
  server rejects unsold models exactly like unknown ones. A pack's `theme.accent`
  replaces lime everywhere (Quanta lime primitives are overridden on `<html>`);
  the "lime is reserved for the Generate CTA and active states" rule applies to
  whatever the accent is. The `default` pack reproduces the original Vireo site
  pixel for pixel.
- **Agent Hero / real-estate pack (2026-11-26):** modeled on Higgsfield
  Property Studio (Walkthrough, Flash Tour, Enhance, Renovation, Virtual
  Staging, Floor plan to 3D). Property Studio runs only on Higgsfield's web app
  (private `realtor-studio` endpoints, user session auth); it is not in the
  REST API or MCP, so we rebuilt the photo formats on public models: one-photo
  edits on Marketing Studio Flare (GPT Image 2.5, keeps room geometry), Flash
  Tour on Seedance 2.5 references, exterior reveal on Kling 3.0. The narrated
  Walkthrough (multi-stage agent, ~1,500–2,000 Higgsfield credits) is not in
  the API; see the Floor Plan Walkthrough entry below for our version. MAGI-2 was first thought to be
  missing from the API (it is not on the docs site) and was used to make
  the pack's own marketing clips; it is in the API under `sand/magi-2/*`
  (see below). Altered-photo results carry a
  server-copied `disclosure` and a labeled download (MLS disclosure rules).
  Brand, domain (`agent-hero-pi.vercel.app`, Vercel project `agent-hero`) and support address are
  placeholders; `EMAIL_FROM` defaults to Resend's test sender until a domain
  is verified.
- **Floor Plan Walkthrough (2026-11-28):** our take on Property Studio's
  narrated Walkthrough, in one run because the REST API has no text-to-speech
  or video stitching. Wan 3.0 reference-to-video takes the floor plan (first
  image), an optional Floor Plan to 3D render and room photos (up to 10
  images), and the agent's notes as the narration script; native audio voices
  it (first built on Wan 3.0; see the MAGI-2 switch below). 30 s at 1080p (Wan 3.0's ceiling) costs $0.20/s = $6.00. Picked over
  Seedance 2.5 (720p max, $13.87 for 30 s) and Wan 3.0 Prime ($8.40). The
  preset carries a flat `credits` price (placeholder 1,500 until the owner
  sets it), read from the pack by slug on every submit and never below the
  run's cost; the result is labeled as a concept rendering. Since Nov 29 the
  main tool (`floor-plan-walkthrough`) runs on Sand AI's MAGI-2 instead
  (owner's choice): `sand/magi-2/*`, documented on open.higgsfield.ai, not on
  the docs site; 1080p only, native audio included, $0.08/s = $2.40 per 30 s
  run. The Wan 3.0 version stays as `floor-plan-walkthrough-wan`. Longer tours
  (45 s to 4 min) would need Extend runs plus stitching, not built. Its cover
  is a copy of the Floor Plan to 3D cover until a real walkthrough is made.
- **GoHighLevel email (2026-11-26):** with `GHL_API_TOKEN` + `GHL_LOCATION_ID`
  set, every email (sign-in link, credits added) goes through that
  sub-account: upsert the contact by email, send via Conversations, then add
  the `GHL_CONTACT_TAG` (default `<brand> user`; tagging is best effort and
  never fails a delivered email). Any GHL error falls back to Resend. Sign-in
  links are kept in GHL's conversation history, so their lifetime drops from
  60 to 15 minutes when GHL is on (they were already single-use). Production
  needs Resend or GHL, not necessarily both. Nothing is tied to an account:
  the token decides the sub-account.
- **Reconcile cron is daily (2026-11-26):** Vercel Hobby rejects schedules
  more frequent than once a day. Webhooks finish runs; for production run the
  reconciler every minute (Vercel Pro or an external cron, see README).
- **Phone-first photo step (2026-11-26):** a preset with `photo` (listing
  tools) shows `PhotoPicker` (`components/generator/photo-picker.tsx`): one
  large button that opens the device's own picker (camera or photo library),
  uploads and attaches. On the image dock it replaces the "+" hint until a
  photo is in; in the video panel it replaces the frames/references zone and
  shows removable thumbnails. "Or pick from my uploads" still opens
  `AssetLibraryModal`. Photos go to image references, else the start frame
  (`photo-target.ts`); opening a tool drops attached media its model can't
  take. Before upload, `lib/studio/prepare-photo.ts` turns HEIC into JPEG
  and scales photos over 4 MB to 3072 px on the long edge (the tools output
  2K), so phone shots upload fast on cellular. The asset library's empty
  state shows a visible Upload button, and the cookie notice is a short
  strip on phones.
- **Flare priced from its token rates (2026-11-26):** the estimate endpoint
  answers Marketing Image Flare/Sunburst with per-token rates, so their rule
  is hand-derived (`source: "description"`) as an upper bound: $0.40 per
  high/2k image plus $0.05 per input photo, scaled by quality and pixel area.
  Until then every listing photo tool was unsellable on the live API. The
  image dock now also shows why Generate is off (phones have no hover).
- **Sign-in links survive link rewriting (2026-11-26):** emails link to
  `/api/auth/email-link?k=<base64url>`, one parameter that forwards only to
  this site's Auth.js callback, so trackers that mangle `&` can't drop the
  token.

## Implementation decisions (build)

- **Scaffold:** the shadcn init command was blocked by the tool sandbox, so the
  project was created by copying the cloned template (`b29cdab`) — same files,
  owner-approved.
- **Ledger idempotency key** is `{reason, refType, refId, bucket}` (the brief's
  key plus `bucket`), because one charge can split across the subscription and
  top-up buckets. Refunds return credits to the buckets that paid, top-up first.
- **Signup bonus** goes to the top-up bucket (never expires).
- **Session** exposes `user.id` and `user.role` only; balances are read live
  (`/api/me`, layout). Admins come from `role: "admin"` or `ADMIN_EMAILS`.
- **Submit retries:** only 429/500/503 (answers that prove nothing was created).
  Network errors, timeouts, 502 and 504 are ambiguous → `pending_submit` → the
  reconciler refunds after 2 min; a late webhook still delivers the result.
  400 "concurrency" from the platform is treated as a definite failure + refund.
- **Run timeout** is 30 minutes (`RUN_TIMEOUT_MINUTES`), not the brief's 15:
  30-second Seedance/Wan renders can legitimately exceed 15 minutes, and a
  premature refund would give away paid platform work.
- **Webhook route** replies immediately and finalizes in `after()`; a bad
  token is a 401 (the platform doesn't retry 4xx); a malformed envelope is 400.
- **Source-length pricing:** uploads and outputs are probed server-side
  (MP4 `mvhd`, WAV header), so edit/motion endpoints are priced from the real
  source duration. When unknown, the maximum is charged and the difference is
  refunded at finalize (`generation_adjust`).
- **Price guard:** flags a model at > 1 % drift from the live estimate and
  refuses the submit at > 25 % (break-even stays positive at the cheapest
  effective credit price ≈ $0.007 with a 2× markup). Fails open when the
  estimate call errors.
- **Uploads** use the platform's presigned URL (per the brief), are recorded
  with an HMAC-signed ticket (so the server only fetches URLs the platform
  issued — no SSRF), size-capped per kind (image 20 MB, video 200 MB, audio
  50 MB), and copied to R2 because platform uploads are tagged temporary.
- **Media ownership:** every attachment URL must belong to the caller (their
  upload or their own output); the server swaps in the fetchable URL.
- **Image generator layout** follows the live site (bottom-docked prompt bar,
  the template's `StudioPromptBox`); video/audio use the 320 px left panel.
  The brief described one layout; the site's structure wins.
- **Generate stays available while runs are in flight** (parallel generations
  up to the plan limit); Cancel lives on the queued tile's hover rail.
- **Audio surface** is complete but hidden (nav + `/audio` 404) until an audio
  model exists — the REST API documents none.
- **Local development** runs with no external service: `pnpm db:dev` (MongoDB
  replica set via mongodb-memory-server binaries), `pnpm mock:higgsfield`
  (documented request shapes), dev mailbox for magic links, local media
  storage, in-process reconciler (`instrumentation.ts`).
- **CSP** allows HTTPS in `connect-src` because presigned upload hosts aren't
  pinned by the docs; narrow it with `CSP_CONNECT_SRC` once known.
- **Plan prices** in `lib/billing/plans.ts` are suggested defaults
  (Starter $12 / Plus $35 / Ultra $89 monthly, 20 % off annual; 1,000 / 3,500 /
  9,000 credits; top-ups 500 / 2,200 / 6,000 credits for $5 / $20 / $50) —
  **owner to confirm** before launch.
- **Marketing media** (hero, auth carousel, model covers, preset covers, loops)
  was generated with Soul 2 and Kling 3.0 through the owner's Higgsfield
  account (≈ 56 platform credits), because the app itself needs a platform key
  to generate. Files live in `public/media`.
- **Catalog notes from implementation:** Kling O3/Omni image-reference cap of 7
  images is our choice (the docs set no maximum); Kling Omni duration offers
  5/10 s so both workflows accept it; Happy Horse offers 3–15 s and Wan 2.6
  720p/1080p so every workflow accepts the chosen value; Kling and MiniMax H3
  prompt limits (2,500 / 7,000) are enforced as hard limits although the docs
  say longer prompts are truncated; Ideogram `image_weight` defaults to 50.
- **Webhook signatures:** the JS SDK v2 accepts `webhook.secret` but never
  transmits it — it only appends `hf_webhook=<url>` (`src/v2/client.ts`,
  `subscribe`). The `X-Webhook-Secret-Key` header belongs to the legacy v1
  job-set API. So v2 deliveries carry no signature; we rely on the HMAC token in
  the URL plus re-fetching the status. Revisit if the docs add a signature.
- **Accessibility:** secondary text is `#9a9b9d` (Quanta's `#828282` fails
  4.5:1 on card surfaces). Lighthouse accessibility: 97+ on the generators.
