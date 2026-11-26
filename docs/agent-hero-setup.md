# Agent Hero — setup and launch guide

Everything still to do to take Agent Hero (`NEXT_PUBLIC_NICHE=real-estate`)
from "deployed" to "live". No secret values belong in this file — they go in
Vercel only.

**Where things are**

- Vercel team **Daken Inc Projects**, project **agent-hero** (Hobby plan).
- Live URL: `https://agent-hero-pi.vercel.app` — the public address; `APP_URL`,
  `AUTH_URL` and `HF_WEBHOOK_BASE_URL` point here. The team-scoped alias
  `agent-hero-dakeninc.vercel.app` stays behind Vercel's login, so never use it
  for links, webhooks or customers.
- Production deploys from branch `claude/lucid-hamilton-9trvg9` until it is
  merged to `main`.
- **Environment variables:** Vercel → agent-hero → Settings → **Environments**
  → click **Production** → Environment Variables → Add. Mark secrets
  **Sensitive**. New values apply only to the next deployment — redeploy after
  changing them.

**Already set in Vercel:** `NEXT_PUBLIC_NICHE`, `MONGODB_DB`, `HF_API_BASE_URL`,
`HF_PRICE_GUARD`, `SIGNUP_BONUS_CREDITS`, `CREDIT_USD_VALUE`, `CREDIT_MARKUP`,
`BLOCK_DISPOSABLE_EMAIL`, `AUTH_SECRET`, `HF_WEBHOOK_SECRET`, `CRON_SECRET`,
`APP_URL`, `AUTH_URL`, `HF_WEBHOOK_BASE_URL`.

---

## 1. Services to connect now (before the domain)

| # | Service | Variables | How |
|---|---|---|---|
| 1 | **Database** — MongoDB Atlas (free) | `MONGODB_URI` | Vercel → agent-hero → Storage / Marketplace → MongoDB Atlas → create a free cluster on **AWS, us-east-1** → connect to agent-hero. Vercel fills `MONGODB_URI`. The app creates its indexes and tools on first start (logs `[db:init]`). |
| 2 | **AI generation** — Higgsfield | `HF_CREDENTIALS` | console.higgsfield.ai → API keys → value is `key_id:key_secret`. |
| 3 | **Email (primary)** — GoHighLevel, **Reputation Hero Agency** sub-account | `GHL_LOCATION_ID`, `GHL_API_TOKEN` | In that sub-account: Settings → Business Profile (location ID; also in the URL after `/location/`). Settings → Private Integrations → Create, scopes **View/Edit Contacts** + **Send Messages**. Contacts get the tag **Agent Hero user** automatically. |
| 4 | **Email (fallback)** — Resend | `AUTH_RESEND_KEY` | resend.com → API Keys → Create → name `agent-hero`, permission **Sending access**, domain **All domains**. Key starts with `re_`, shown once. Leave `EMAIL_FROM` blank for now (uses `onboarding@resend.dev`, which only delivers to your own Resend account email until a domain is verified). |
| 5 | **Payments** — Stripe (test mode is fine) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*` | Developers → API keys (secret key). Webhooks → Add endpoint `https://<site>/api/webhooks/stripe` with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `customer.subscription.updated`, `customer.subscription.deleted`, `charge.refunded` → copy the signing secret. Create 6 recurring prices (Agent, Team, Brokerage × monthly/annual) and 3 one-time top-ups; put their price IDs in the `STRIPE_PRICE_*` variables (names in `.env.example`). |
| 6 | **Media storage** — S3-compatible bucket | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE_URL` (+ `R2_ENDPOINT` for non-Cloudflare) | Cloudflare R2 works today. AWS S3 or Supabase Storage need a small code change first (region setting) — ask before using them. The bucket must allow public reads (or a CDN in front) and CORS `GET` from the site's origin. |
| 7 | **Admin access** | `ADMIN_EMAILS` | Your email; gives you the Admin panel after sign-in. |

### Cloudflare R2 step by step (row 6)

1. dash.cloudflare.com → **R2 Object Storage** (a payment method is required
   even on the free tier: 10 GB storage, no download fees).
2. **Create bucket** → name `agent-hero-media`, location Automatic.
3. Bucket → **Settings → Public Development URL** → Enable → copy the
   `https://pub-….r2.dev` URL. (Rate-limited, fine for testing; at launch,
   connect a custom domain such as `media.yourdomain.com` under
   **Custom Domains** and use that URL instead.)
4. Bucket → **Settings → CORS policy** → Add:

   ```json
   [
     {
       "AllowedOrigins": [
         "https://agent-hero-pi.vercel.app"
       ],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

   (Add `https://yourdomain.com` when the domain is live.)
5. R2 overview → **Manage R2 API Tokens → Create API token** → permission
   **Object Read & Write**, apply to **specific bucket** `agent-hero-media` →
   create. Copy the **Access Key ID** and **Secret Access Key** (shown once).
   The **Account ID** is on the R2 overview page.
6. Vercel Production variables:

   | Variable | Value |
   |---|---|
   | `R2_ACCOUNT_ID` | the Account ID |
   | `R2_ACCESS_KEY_ID` | the Access Key ID (Sensitive) |
   | `R2_SECRET_ACCESS_KEY` | the Secret Access Key (Sensitive) |
   | `R2_BUCKET` | `agent-hero-media` |
   | `R2_PUBLIC_BASE_URL` | the `https://pub-….r2.dev` URL, no trailing slash |

Then: **redeploy**, and make the site public — Vercel → agent-hero → Settings →
**Deployment Protection** → Vercel Authentication off for Production (or add
the custom domain, which is excluded). Higgsfield and Stripe webhooks can't
reach a protected site.

---

## 2. When the domain is ready

Use **separate subdomains** for each email service so their DNS records don't
clash, e.g. `send.yourdomain.com` (Resend) and the one GoHighLevel suggests
(e.g. `mg.yourdomain.com`).

### 2a. Point the domain at Vercel

1. Vercel → agent-hero → Settings → **Domains** → Add `yourdomain.com` (and
   `www`). Add the DNS records Vercel shows at your DNS provider.
2. Update these Production variables to `https://yourdomain.com`:
   `APP_URL`, `AUTH_URL`, `HF_WEBHOOK_BASE_URL`.
3. Stripe → Webhooks: change the endpoint to `https://yourdomain.com/api/webhooks/stripe`
   (new signing secret → update `STRIPE_WEBHOOK_SECRET`).
4. Storage CORS: allow `https://yourdomain.com`.

### 2b. Resend (fallback sender)

1. Resend → **Domains → Add Domain** → `send.yourdomain.com`.
2. Add the SPF, DKIM and MX records Resend shows at your DNS provider →
   **Verify** (minutes to a few hours).
3. Vercel: `EMAIL_FROM` = `Agent Hero <login@send.yourdomain.com>`.

### 2c. GoHighLevel (primary sender)

1. In the Reputation Hero Agency sub-account: Settings → Email Services →
   set up the dedicated sending domain (**LC Email**) on its own subdomain and
   add the DNS records it shows.
2. Optional: `GHL_EMAIL_FROM` = the address to send from (blank = the
   sub-account's default sender).

### 2d. Brand placeholders

1. Vercel: `SUPPORT_EMAIL` = a real inbox you check.
2. Ask to update the Agent Hero pack (`niches/real-estate/index.ts`):
   `productionUrl`, `supportEmail`, `emailFrom`, and the brand name if it
   changes from "Agent Hero".

### 2e. Redeploy and test

Sign in with a fresh email → the sign-in email arrives from the new sender →
the contact appears in Reputation Hero Agency tagged **Agent Hero user** →
generate a staging image → buy credits with Stripe test card
`4242 4242 4242 4242`.

---

## 3. Before real customers

- **Reconcile cron:** Vercel Hobby runs it once a day. For production, upgrade
  to Pro and set the schedule in `vercel.json` to `* * * * *`, or use an
  external cron (e.g. cron-job.org) calling `GET /api/cron/reconcile` with
  header `Authorization: Bearer <CRON_SECRET>` every minute.
- **Prices:** synced against the live API on 2026-11-26. The ten photo tools
  run on Marketing Image 2.5 Flare, which Higgsfield bills by tokens, so its
  price is a cautious estimate from the published rates: **90 credits** per
  photo ($0.90 at the 2× markup; about $0.45 cost). Exterior Reveal is 85,
  Flash Tour 925 (10 s). Once real runs show the actual cost (Higgsfield
  console → usage), lower it in Admin → Models & pricing. A model still on a
  placeholder price is never sold on the live API — Generate stays off with
  "This option isn't available yet". Review plan amounts in
  `lib/billing/plans.ts` against these prices.
- **Stripe:** switch to live keys and live price IDs.
- **Legal:** review Terms/Privacy pages for the Agent Hero brand and the
  virtual-staging disclosure language.
- **Merge** the working branch into `main` so pushes deploy automatically.
