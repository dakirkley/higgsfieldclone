import "server-only"

import type { ReactElement } from "react"
import { render } from "@react-email/render"
import { ObjectId } from "mongodb"
import { Resend } from "resend"

import { BRAND } from "@/lib/brand"
import { collections } from "@/lib/db/collections"
import { env, ghlConfigured, type Env } from "@/lib/env"

import { sendGhlEmail } from "./ghl"

/**
 * Transactional email. With GoHighLevel configured it goes through that
 * sub-account (the recipient becomes a tagged contact) and falls back to
 * Resend if GHL fails; otherwise it goes through Resend. With neither,
 * outside production, the message is printed to the server log and kept in
 * the dev_mailbox collection (24 h TTL) so E2E tests can follow magic links.
 */
let resend: Resend | undefined

/**
 * E2E runs (local or a preview deploy, never Vercel production) sign in with
 * addresses on the reserved `.test` TLD (RFC 2606). Those can't receive mail,
 * so they're kept in the test mailbox only and skip the per-IP send limits.
 */
export function isE2eAddress(email: string): boolean {
  return (
    env().E2E_TEST_MODE &&
    process.env.VERCEL_ENV !== "production" &&
    email.toLowerCase().endsWith(".test")
  )
}

export async function sendEmail(input: {
  to: string
  subject: string
  react: ReactElement
  text: string
  /** The link a dev/test reader needs (magic link). */
  devUrl?: string
}): Promise<void> {
  const value = env()
  // E2E runs (local or a preview deploy) read magic links from the test mailbox.
  const capture =
    Boolean(input.devUrl) &&
    ((value.E2E_TEST_MODE && process.env.VERCEL_ENV !== "production") ||
      (!value.AUTH_RESEND_KEY &&
        !ghlConfigured(value) &&
        value.NODE_ENV !== "production"))
  if (capture) await storeDevMail(input.to, input.subject, input.devUrl!)
  if (capture && isE2eAddress(input.to)) return
  if (ghlConfigured(value)) {
    try {
      await sendThroughGhl(value, input)
      return
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      if (!value.AUTH_RESEND_KEY)
        throw new Error(`Email delivery failed: ${reason}`)
      console.error(`[email] GoHighLevel failed, using Resend: ${reason}`)
    }
  }
  if (value.AUTH_RESEND_KEY) {
    resend ??= new Resend(value.AUTH_RESEND_KEY)
    const { error } = await resend.emails.send({
      from: value.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      react: input.react,
      text: input.text,
    })
    if (error) throw new Error(`Email delivery failed: ${error.message}`)
    return
  }
  if (value.NODE_ENV === "production")
    throw new Error("AUTH_RESEND_KEY is required to send email in production")
  console.info(
    `\n[email:dev] To: ${input.to}\n[email:dev] Subject: ${input.subject}\n${
      input.devUrl ? `[email:dev] Link: ${input.devUrl}\n` : ""
    }`
  )
}

async function sendThroughGhl(
  value: Env,
  input: { to: string; subject: string; react: ReactElement; text: string }
): Promise<void> {
  await sendGhlEmail(
    {
      token: value.GHL_API_TOKEN!,
      locationId: value.GHL_LOCATION_ID!,
      baseUrl: value.GHL_API_BASE_URL,
      tag: value.GHL_CONTACT_TAG,
      ...(value.GHL_EMAIL_FROM ? { emailFrom: value.GHL_EMAIL_FROM } : {}),
      source: BRAND.name,
    },
    {
      to: input.to,
      subject: input.subject,
      html: await render(input.react),
      text: input.text,
    }
  )
}

async function storeDevMail(
  to: string,
  subject: string,
  url: string
): Promise<void> {
  const { devMailbox } = await collections()
  await devMailbox.insertOne({
    _id: new ObjectId(),
    to: to.toLowerCase(),
    subject,
    url,
    createdAt: new Date(),
  })
}
